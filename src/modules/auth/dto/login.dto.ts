import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({
    example: 'mahasiswa@sigap.ac.id',
    description: 'Email akun pengguna.',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    example: 'Password123',
    description: 'Password akun pengguna.',
  })
  @IsString()
  @IsNotEmpty()
  password: string;
}
