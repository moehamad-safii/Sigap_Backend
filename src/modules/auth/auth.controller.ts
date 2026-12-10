import { Controller, Post, Body, Get, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';

import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  @ApiOperation({
    summary: 'Registrasi akun mahasiswa',
    description: 'Membuat akun baru dengan role MAHASISWA.',
  })
  @ApiBody({ type: RegisterDto })
  @ApiResponse({ status: 201, description: 'Registrasi berhasil.' })
  @ApiResponse({ status: 400, description: 'Data registrasi tidak valid.' })
  @ApiResponse({ status: 409, description: 'Email sudah digunakan.' })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @ApiOperation({
    summary: 'Login pengguna',
    description: 'Login menggunakan email dan password untuk mendapatkan JWT.',
  })
  @ApiBody({ type: LoginDto })
  @ApiResponse({ status: 200, description: 'Login berhasil.' })
  @ApiResponse({ status: 401, description: 'Email atau password salah.' })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Melihat profil pengguna',
    description: 'Mengambil profil berdasarkan JWT pengguna yang sedang login.',
  })
  @ApiResponse({ status: 200, description: 'Profil berhasil diambil.' })
  @ApiResponse({
    status: 401,
    description: 'Token tidak valid atau tidak tersedia.',
  })
  profile(
    @Req()
    req: Request & {
      user: { userId: string };
    },
  ) {
    return this.authService.getProfile(req.user.userId);
  }
}
