import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  IsUrl,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateReportDto {
  @ApiProperty({
    example: 'Lampu Ruang Kelas',
    description: 'Nama fasilitas yang mengalami masalah.',
    maxLength: 150,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  facility!: string;

  @ApiProperty({
    example: 'Gedung A Lantai 2',
    description: 'Lokasi fasilitas yang dilaporkan.',
    maxLength: 255,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  location!: string;

  @ApiProperty({
    example: 'Lampu ruang kelas mati dan perlu diperbaiki.',
    description: 'Penjelasan detail permasalahan fasilitas.',
    maxLength: 2000,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  description!: string;

  @ApiProperty({
    example: '7823240a-1759-49bc-a764-e80311e0b13d',
    description: 'UUID kategori laporan.',
  })
  @IsUUID()
  categoryId!: string;

  @ApiPropertyOptional({
    example: 'https://example.com/foto-laporan.jpg',
    description: 'URL foto bukti laporan (opsional).',
  })
  @IsOptional()
  @IsString()
  @IsUrl()
  photo?: string;
}
