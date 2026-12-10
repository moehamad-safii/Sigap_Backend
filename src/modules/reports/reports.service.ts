import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../../infrastructure/database/prisma.service.js';
import { CreateReportDto } from './dto/create-report.dto.js';
import { UpdateReportStatusDto } from './dto/update-report-status.dto.js';
import {
  Prisma,
  ReportStatus,
  UserRole,
  NotificationType,
} from '@prisma/client';
import { ReportQueryDto } from './dto/report-query.dto.js';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  // Membuat laporan baru sekaligus notifikasi
  async create(userId: string, dto: CreateReportDto) {
    const category = await this.prisma.reportCategory.findUnique({
      where: { id: dto.categoryId },
    });

    if (!category) {
      throw new BadRequestException('Kategori tidak ditemukan');
    }

    return this.prisma.$transaction(async (tx) => {
      // 1. Membuat laporan dan riwayat awal
      const report = await tx.report.create({
        data: {
          title: dto.facility,
          facility: dto.facility,
          location: dto.location,
          description: dto.description,
          photo: dto.photo,
          reporterId: userId,
          categoryId: dto.categoryId,

          histories: {
            create: {
              status: ReportStatus.MENUNGGU,
              note: 'Laporan berhasil dibuat',
              changedById: userId,
            },
          },
        },
        include: {
          category: true,
          reporter: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          histories: true,
        },
      });

      // 2. Membuat notifikasi untuk mahasiswa
      await tx.notification.create({
        data: {
          userId,
          reportId: report.id,
          title: 'Laporan berhasil dikirim',
          message: `Laporan fasilitas "${report.facility}" berhasil dikirim dan sedang menunggu penanganan.`,
          type: NotificationType.REPORT_CREATED,
        },
      });

      // 3. Mengembalikan hasil
      return {
        message: 'Laporan berhasil dikirim',
        data: report,
      };
    });
  }
  // Mengambil semua laporan
  async findAll() {
    return this.prisma.report.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        category: true,
        reporter: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  // Mengambil detail laporan
  async findOne(id: string) {
    const report = await this.prisma.report.findUnique({
      where: { id },
      include: {
        category: true,
        reporter: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        histories: {
          include: {
            changedBy: {
              select: {
                id: true,
                name: true,
                role: true,
              },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!report) {
      throw new NotFoundException('Laporan tidak ditemukan');
    }

    return report;
  }

  // Mengambil laporan milik pengguna login
  async findMyReports(userId: string) {
    return this.prisma.report.findMany({
      where: { reporterId: userId },
      orderBy: { createdAt: 'desc' },
      include: {
        category: true,
        histories: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });
  }

  async updateStatus(
    id: string,
    userId: string,
    role: UserRole,
    dto: UpdateReportStatusDto,
  ) {
    // 1. Hanya ADMIN dan PETUGAS yang boleh mengubah status
    if (role !== UserRole.ADMIN && role !== UserRole.PETUGAS) {
      throw new ForbiddenException(
        'Hanya ADMIN dan PETUGAS yang dapat mengubah status laporan',
      );
    }

    // 2. Periksa apakah laporan tersedia
    const report = await this.prisma.report.findUnique({
      where: { id },
    });

    if (!report) {
      throw new NotFoundException('Laporan tidak ditemukan');
    }

    // 3. Aturan transisi status
    const allowedTransitions: Record<ReportStatus, ReportStatus[]> = {
      MENUNGGU: [ReportStatus.DIPROSES, ReportStatus.DITOLAK],
      DIPROSES: [ReportStatus.SELESAI, ReportStatus.DITOLAK],
      SELESAI: [],
      DITOLAK: [],
    };

    // 4. Validasi perubahan status
    if (!allowedTransitions[report.status].includes(dto.status)) {
      throw new BadRequestException(
        `Perubahan status dari ${report.status} ke ${dto.status} tidak diperbolehkan`,
      );
    }

    // 5. Update status, riwayat, dan notifikasi dalam satu transaksi
    return this.prisma.$transaction(async (tx) => {
      await tx.report.update({
        where: { id },
        data: {
          status: dto.status,
        },
      });

      await tx.reportStatusHistory.create({
        data: {
          reportId: id,
          status: dto.status,
          note: dto.note,
          changedById: userId,
        },
      });

      // 6. Kirim notifikasi kepada pemilik laporan
      await tx.notification.create({
        data: {
          userId: report.reporterId,
          reportId: report.id,
          title: 'Status laporan diperbarui',
          message: `Status laporan "${report.facility}" berubah menjadi ${dto.status}.`,
          type: NotificationType.STATUS_UPDATED,
        },
      });

      // 7. Kembalikan laporan beserta riwayat
      return tx.report.findUnique({
        where: { id },
        include: {
          category: true,
          reporter: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          histories: {
            include: {
              changedBy: {
                select: {
                  id: true,
                  name: true,
                  role: true,
                },
              },
            },
            orderBy: {
              createdAt: 'asc',
            },
          },
        },
      });
    });
  }
  // BFF untuk desktop / web
  async findForWeb(query: ReportQueryDto) {
    const reports = await this.prisma.report.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        category: true,
        reporter: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        histories: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    return reports.map((report) => ({
      id: report.id,
      reporter: report.reporter.name,
      reporterEmail: report.reporter.email,
      facility: report.facility,
      category: report.category.name,
      location: report.location,
      description: report.description,
      photo: report.photo,
      status: report.status,
      createdAt: report.createdAt,
      updatedAt: report.updatedAt,
      history: report.histories,
    }));
  }

  // BFF untuk aplikasi mobile

  async findForMobile(userId: string, query: ReportQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: Prisma.ReportWhereInput = {
      reporterId: userId,

      ...(query.status && {
        status: query.status,
      }),

      ...(query.categoryId && {
        categoryId: query.categoryId,
      }),

      ...(query.search && {
        OR: [
          {
            facility: {
              contains: query.search,
              mode: 'insensitive',
            },
          },
          {
            location: {
              contains: query.search,
              mode: 'insensitive',
            },
          },
          {
            description: {
              contains: query.search,
              mode: 'insensitive',
            },
          },
        ],
      }),

      ...(query.startDate || query.endDate
        ? {
            createdAt: {
              ...(query.startDate && {
                gte: new Date(query.startDate),
              }),
              ...(query.endDate && {
                lte: new Date(query.endDate),
              }),
            },
          }
        : {}),
    };

    const [reports, total] = await this.prisma.$transaction([
      this.prisma.report.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
        select: {
          id: true,
          facility: true,
          location: true,
          status: true,
          createdAt: true,
          category: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),

      this.prisma.report.count({ where }),
    ]);

    return {
      data: reports,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Detail laporan hanya bisa dilihat pemilik atau petugas/admin
  async findOneForUser(id: string, userId: string, role: UserRole) {
    const report = await this.findOne(id);

    if (
      report.reporterId !== userId &&
      role !== UserRole.PETUGAS &&
      role !== UserRole.ADMIN
    ) {
      throw new ForbiddenException('Kamu tidak memiliki akses ke laporan ini');
    }

    return report;
  }

  async getDashboardSummary() {
    const [total, waiting, processing, completed, rejected] = await Promise.all(
      [
        this.prisma.report.count(),
        this.prisma.report.count({
          where: { status: ReportStatus.MENUNGGU },
        }),
        this.prisma.report.count({
          where: { status: ReportStatus.DIPROSES },
        }),
        this.prisma.report.count({
          where: { status: ReportStatus.SELESAI },
        }),
        this.prisma.report.count({
          where: { status: ReportStatus.DITOLAK },
        }),
      ],
    );

    return {
      total,
      byStatus: {
        MENUNGGU: waiting,
        DIPROSES: processing,
        SELESAI: completed,
        DITOLAK: rejected,
      },
    };
  }
}
