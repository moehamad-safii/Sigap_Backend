import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
  IsInt,
} from 'class-validator';

import { Type } from 'class-transformer';
import { ReportStatus } from '@prisma/client';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class ReportQueryDto {
  @ApiPropertyOptional({ example: 1, description: 'Nomor halaman.' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    example: 10,
    description: 'Jumlah data per halaman, maksimal 100.',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @ApiPropertyOptional({
    example: 'Lampu',
    description: 'Kata kunci pencarian laporan.',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: ReportStatus, example: ReportStatus.MENUNGGU })
  @IsOptional()
  @IsEnum(ReportStatus)
  status?: ReportStatus;

  @ApiPropertyOptional({
    example: '7823240a-1759-49bc-a764-e80311e0b13d',
    description: 'Filter berdasarkan UUID kategori.',
  })
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiPropertyOptional({
    example: '2026-12-01',
    description: 'Filter tanggal mulai.',
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({
    example: '2026-12-08',
    description: 'Filter tanggal akhir.',
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}
