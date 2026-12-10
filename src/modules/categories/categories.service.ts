import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../../infrastructure/database/prisma.service.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateCategoryDto) {
    const existing = await this.prisma.reportCategory.findUnique({
      where: { name: dto.name },
    });

    if (existing) {
      throw new ConflictException('Kategori sudah tersedia');
    }

    return this.prisma.reportCategory.create({
      data: { name: dto.name },
    });
  }

  async findAll() {
    return this.prisma.reportCategory.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { reports: true },
        },
      },
    });
  }

  async findOne(id: string) {
    const category = await this.prisma.reportCategory.findUnique({
      where: { id },
      include: {
        _count: {
          select: { reports: true },
        },
      },
    });

    if (!category) {
      throw new NotFoundException('Kategori tidak ditemukan');
    }

    return category;
  }

  async remove(id: string) {
    const category = await this.findOne(id);

    if (category._count.reports > 0) {
      throw new ConflictException(
        'Kategori tidak dapat dihapus karena sudah digunakan laporan',
      );
    }

    await this.prisma.reportCategory.delete({
      where: { id },
    });

    return { message: 'Kategori berhasil dihapus' };
  }
}
