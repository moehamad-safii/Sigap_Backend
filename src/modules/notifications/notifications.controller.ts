import {
  Controller,
  Get,
  Patch,
  Delete,
  Param,
  Query,
  Req,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';

import { NotificationsService } from './notifications.service.js';
import { NotificationQueryDto } from './dto/notification-query.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

interface AuthenticatedRequest {
  user: {
    userId: string;
    role: string;
  };
}

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @ApiOperation({
    summary: 'Melihat daftar notifikasi',
    description:
      'Mengambil notifikasi milik pengguna yang sedang login dengan pagination.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiResponse({
    status: 200,
    description: 'Daftar notifikasi berhasil diambil.',
  })
  @ApiResponse({ status: 401, description: 'Token tidak valid.' })
  findAll(
    @Req() req: AuthenticatedRequest,
    @Query() query: NotificationQueryDto,
  ) {
    return this.notificationsService.findAll(req.user.userId, query);
  }

  @Get('unread-count')
  @ApiOperation({
    summary: 'Menghitung notifikasi belum dibaca',
    description: 'Mengambil jumlah notifikasi yang belum dibaca oleh pengguna.',
  })
  @ApiResponse({
    status: 200,
    description: 'Jumlah notifikasi berhasil diambil.',
  })
  getUnreadCount(@Req() req: AuthenticatedRequest) {
    return this.notificationsService.getUnreadCount(req.user.userId);
  }

  @Patch('read-all')
  @ApiOperation({
    summary: 'Menandai seluruh notifikasi sebagai dibaca',
    description:
      'Mengubah seluruh notifikasi milik pengguna menjadi sudah dibaca.',
  })
  @ApiResponse({
    status: 200,
    description: 'Seluruh notifikasi berhasil diperbarui.',
  })
  markAllAsRead(@Req() req: AuthenticatedRequest) {
    return this.notificationsService.markAllAsRead(req.user.userId);
  }

  @Patch(':id/read')
  @ApiOperation({
    summary: 'Menandai satu notifikasi sebagai dibaca',
    description:
      'Hanya dapat mengubah notifikasi milik pengguna yang sedang login.',
  })
  @ApiParam({ name: 'id', description: 'UUID notifikasi.' })
  @ApiResponse({
    status: 200,
    description: 'Notifikasi berhasil ditandai dibaca.',
  })
  @ApiResponse({ status: 404, description: 'Notifikasi tidak ditemukan.' })
  markAsRead(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.notificationsService.markAsRead(id, req.user.userId);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Menghapus notifikasi',
    description: 'Menghapus notifikasi milik pengguna yang sedang login.',
  })
  @ApiParam({ name: 'id', description: 'UUID notifikasi.' })
  @ApiResponse({ status: 200, description: 'Notifikasi berhasil dihapus.' })
  @ApiResponse({ status: 404, description: 'Notifikasi tidak ditemukan.' })
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.notificationsService.remove(id, req.user.userId);
  }
}
