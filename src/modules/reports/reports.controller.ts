import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Req,
  UseGuards,
  ParseUUIDPipe,
  ForbiddenException,
  Query,
} from '@nestjs/common';

import { Request } from 'express';
import { UserRole, ReportStatus } from '@prisma/client';

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiBody,
  ApiQuery,
} from '@nestjs/swagger';

import { ReportsService } from './reports.service.js';
import { CreateReportDto } from './dto/create-report.dto.js';
import { UpdateReportStatusDto } from './dto/update-report-status.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { ReportQueryDto } from './dto/report-query.dto.js';

type AuthenticatedRequest = Request & {
  user: {
    userId: string;
    email: string;
    role: UserRole;
  };
};

@ApiTags('Reports')
@ApiBearerAuth()
@Controller('reports')
@UseGuards(JwtAuthGuard)
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @Post()
  @ApiOperation({
    summary: 'Membuat laporan fasilitas kampus',
    description:
      'Mahasiswa mengirim laporan kerusakan atau masalah fasilitas kampus.',
  })
  @ApiBody({ type: CreateReportDto })
  @ApiResponse({ status: 201, description: 'Laporan berhasil dibuat.' })
  @ApiResponse({
    status: 400,
    description: 'Data laporan atau kategori tidak valid.',
  })
  @ApiResponse({ status: 401, description: 'Token tidak valid.' })
  create(@Req() req: AuthenticatedRequest, @Body() dto: CreateReportDto) {
    return this.reportsService.create(req.user.userId, dto);
  }

  // Endpoint khusus web
  @Get('web')
  @ApiOperation({
    summary: 'Mengambil data laporan untuk Web',
    description:
      'Khusus ADMIN dan PETUGAS. Mendukung pencarian, filter, dan pagination.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: ReportStatus })
  @ApiQuery({ name: 'categoryId', required: false, type: String })
  @ApiQuery({
    name: 'startDate',
    required: false,
    type: String,
    example: '2026-12-01',
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    type: String,
    example: '2026-12-08',
  })
  @ApiResponse({
    status: 200,
    description: 'Data laporan Web berhasil diambil.',
  })
  @ApiResponse({
    status: 403,
    description: 'Akses hanya untuk ADMIN atau PETUGAS.',
  })
  findForWeb(@Req() req: AuthenticatedRequest, @Query() query: ReportQueryDto) {
    this.checkStaff(req.user.role);
    return this.reportsService.findForWeb(query);
  }

  // Endpoint khusus mobile
  @Get('mobile')
  @ApiOperation({
    summary: 'Mengambil data laporan untuk Mobile',
    description: 'Mengambil data laporan sesuai pengguna yang sedang login.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: ReportStatus })
  @ApiQuery({ name: 'categoryId', required: false, type: String })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  @ApiResponse({
    status: 200,
    description: 'Data laporan Mobile berhasil diambil.',
  })
  @ApiResponse({ status: 401, description: 'Token tidak valid.' })
  findForMobile(
    @Req() req: AuthenticatedRequest,
    @Query() query: ReportQueryDto,
  ) {
    return this.reportsService.findForMobile(req.user.userId, query);
  }

  // Laporan milik pengguna login
  @Get('my-reports')
  @ApiOperation({
    summary: 'Melihat laporan milik sendiri',
    description:
      'Mengambil seluruh laporan yang dibuat oleh pengguna yang sedang login.',
  })
  @ApiResponse({
    status: 200,
    description: 'Daftar laporan pribadi berhasil diambil.',
  })
  findMyReports(@Req() req: AuthenticatedRequest) {
    return this.reportsService.findMyReports(req.user.userId);
  }

  // Semua laporan untuk petugas/admin
  @Get()
  @ApiOperation({
    summary: 'Melihat seluruh laporan',
    description: 'Khusus ADMIN dan PETUGAS.',
  })
  @ApiResponse({
    status: 200,
    description: 'Seluruh laporan berhasil diambil.',
  })
  @ApiResponse({
    status: 403,
    description: 'Akses hanya untuk ADMIN atau PETUGAS.',
  })
  findAll(@Req() req: AuthenticatedRequest) {
    this.checkStaff(req.user.role);
    return this.reportsService.findAll();
  }

  // Dashboard
  @Get('dashboard/summary')
  @ApiOperation({
    summary: 'Mengambil ringkasan dashboard',
    description:
      'Menampilkan jumlah laporan berdasarkan status. Khusus ADMIN dan PETUGAS.',
  })
  @ApiResponse({
    status: 200,
    description: 'Ringkasan dashboard berhasil diambil.',
  })
  @ApiResponse({
    status: 403,
    description: 'Akses hanya untuk ADMIN atau PETUGAS.',
  })
  getDashboardSummary(@Req() req: AuthenticatedRequest) {
    this.checkStaff(req.user.role);
    return this.reportsService.getDashboardSummary();
  }

  // Detail laporan
  @Get(':id')
  @ApiOperation({
    summary: 'Melihat detail laporan',
    description:
      'Mengambil detail laporan beserta riwayat status. Mahasiswa hanya dapat melihat laporan miliknya.',
  })
  @ApiParam({ name: 'id', description: 'UUID laporan.' })
  @ApiResponse({ status: 200, description: 'Detail laporan berhasil diambil.' })
  @ApiResponse({
    status: 403,
    description: 'Tidak memiliki akses ke laporan ini.',
  })
  @ApiResponse({ status: 404, description: 'Laporan tidak ditemukan.' })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.reportsService.findOneForUser(
      id,
      req.user.userId,
      req.user.role,
    );
  }

  // Perbarui status laporan
  @Patch(':id/status')
  @ApiOperation({
    summary: 'Memperbarui status laporan',
    description:
      'ADMIN dan PETUGAS dapat mengubah status laporan sesuai aturan transisi status.',
  })
  @ApiParam({ name: 'id', description: 'UUID laporan.' })
  @ApiBody({ type: UpdateReportStatusDto })
  @ApiResponse({
    status: 200,
    description: 'Status laporan berhasil diperbarui.',
  })
  @ApiResponse({
    status: 400,
    description: 'Transisi status tidak diperbolehkan.',
  })
  @ApiResponse({
    status: 403,
    description: 'Akses hanya untuk ADMIN atau PETUGAS.',
  })
  @ApiResponse({ status: 404, description: 'Laporan tidak ditemukan.' })
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: AuthenticatedRequest,
    @Body() dto: UpdateReportStatusDto,
  ) {
    return this.reportsService.updateStatus(
      id,
      req.user.userId,
      req.user.role,
      dto,
    );
  }

  private checkStaff(role: UserRole) {
    if (role !== UserRole.PETUGAS && role !== UserRole.ADMIN) {
      throw new ForbiddenException(
        'Hanya Petugas atau Admin yang dapat mengakses data ini',
      );
    }
  }
}
