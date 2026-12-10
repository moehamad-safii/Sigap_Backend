import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({
    example: 'Budi Santoso',
    description: 'Nama lengkap mahasiswa.',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    example: 'mahasiswa@sigap.ac.id',
    description: 'Email aktif pengguna.',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    example: 'Password123',
    description: 'Password minimal 8 karakter.',
    minLength: 8,
  })
  @IsString()
  @MinLength(8)
  password: string;
}
