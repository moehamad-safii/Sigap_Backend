import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  UseGuards,
  ParseUUIDPipe,
  Req,
  ForbiddenException,
} from '@nestjs/common';

import { Request } from 'express';
import { UserRole } from '@prisma/client';

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';

import { UsersService } from './users.service.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UpdateUserRoleDto } from './dto/update-user-role.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

type AuthenticatedRequest = Request & {
  user: {
    userId: string;
    email: string;
    role: UserRole;
  };
};

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  private checkAdmin(role: UserRole) {
    if (role !== UserRole.ADMIN) {
      throw new ForbiddenException(
        'Hanya ADMIN yang dapat mengakses User Management',
      );
    }
  }

  @Get()
  @ApiOperation({
    summary: 'Melihat seluruh pengguna',
    description: 'Hanya ADMIN yang dapat melihat daftar pengguna.',
  })
  @ApiResponse({
    status: 200,
    description: 'Daftar pengguna berhasil diambil.',
  })
  @ApiResponse({ status: 401, description: 'Token tidak valid.' })
  @ApiResponse({ status: 403, description: 'Akses hanya untuk ADMIN.' })
  findAll(@Req() req: AuthenticatedRequest) {
    this.checkAdmin(req.user.role);
    return this.usersService.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Melihat detail pengguna',
    description: 'Mengambil data pengguna berdasarkan ID. Khusus ADMIN.',
  })
  @ApiParam({ name: 'id', description: 'UUID pengguna.' })
  @ApiResponse({
    status: 200,
    description: 'Detail pengguna berhasil diambil.',
  })
  @ApiResponse({ status: 404, description: 'Pengguna tidak ditemukan.' })
  @ApiResponse({ status: 403, description: 'Akses hanya untuk ADMIN.' })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: AuthenticatedRequest,
  ) {
    this.checkAdmin(req.user.role);
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Memperbarui data pengguna',
    description: 'Memperbarui nama atau email pengguna. Khusus ADMIN.',
  })
  @ApiParam({ name: 'id', description: 'UUID pengguna.' })
  @ApiBody({ type: UpdateUserDto })
  @ApiResponse({
    status: 200,
    description: 'Data pengguna berhasil diperbarui.',
  })
  @ApiResponse({ status: 400, description: 'Data tidak valid.' })
  @ApiResponse({ status: 403, description: 'Akses hanya untuk ADMIN.' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserDto,
    @Req() req: AuthenticatedRequest,
  ) {
    this.checkAdmin(req.user.role);
    return this.usersService.update(id, dto);
  }

  @Patch(':id/role')
  @ApiOperation({
    summary: 'Mengubah role pengguna',
    description:
      'Mengubah role pengguna menjadi MAHASISWA, PETUGAS, atau ADMIN.',
  })
  @ApiParam({ name: 'id', description: 'UUID pengguna.' })
  @ApiBody({ type: UpdateUserRoleDto })
  @ApiResponse({
    status: 200,
    description: 'Role pengguna berhasil diperbarui.',
  })
  @ApiResponse({ status: 400, description: 'Role tidak valid.' })
  @ApiResponse({ status: 403, description: 'Akses hanya untuk ADMIN.' })
  updateRole(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserRoleDto,
    @Req() req: AuthenticatedRequest,
  ) {
    this.checkAdmin(req.user.role);
    return this.usersService.updateRole(id, dto);
  }
}
