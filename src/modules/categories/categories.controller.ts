import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';

import { CategoriesService } from './categories.service.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

@ApiTags('Categories')
@ApiBearerAuth()
@Controller('categories')
@UseGuards(JwtAuthGuard)
export class CategoriesController {
  constructor(private categoriesService: CategoriesService) {}

  @Get()
  @ApiOperation({ summary: 'Melihat seluruh kategori laporan' })
  @ApiResponse({
    status: 200,
    description: 'Daftar kategori berhasil diambil.',
  })
  @ApiResponse({
    status: 401,
    description: 'Token tidak valid atau tidak tersedia.',
  })
  findAll() {
    return this.categoriesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Melihat detail kategori berdasarkan ID' })
  @ApiParam({ name: 'id', description: 'UUID kategori.' })
  @ApiResponse({
    status: 200,
    description: 'Detail kategori berhasil diambil.',
  })
  @ApiResponse({ status: 404, description: 'Kategori tidak ditemukan.' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.categoriesService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Membuat kategori laporan baru' })
  @ApiBody({ type: CreateCategoryDto })
  @ApiResponse({ status: 201, description: 'Kategori berhasil dibuat.' })
  @ApiResponse({
    status: 400,
    description: 'Nama kategori tidak valid atau duplikat.',
  })
  create(@Body() dto: CreateCategoryDto) {
    return this.categoriesService.create(dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Menghapus kategori laporan' })
  @ApiParam({ name: 'id', description: 'UUID kategori.' })
  @ApiResponse({ status: 200, description: 'Kategori berhasil dihapus.' })
  @ApiResponse({ status: 404, description: 'Kategori tidak ditemukan.' })
  @ApiResponse({
    status: 400,
    description: 'Kategori masih digunakan oleh laporan.',
  })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.categoriesService.remove(id);
  }
}
