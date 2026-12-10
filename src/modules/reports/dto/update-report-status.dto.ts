import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';

import { ReportStatus } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateReportStatusDto {
  @ApiProperty({
    enum: ReportStatus,
    example: ReportStatus.DIPROSES,
    description: 'Status baru laporan.',
  })
  @IsEnum(ReportStatus)
  status!: ReportStatus;

  @ApiPropertyOptional({
    example: 'Laporan sedang ditangani oleh petugas.',
    description: 'Catatan perubahan status, maksimal 500 karakter.',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}
