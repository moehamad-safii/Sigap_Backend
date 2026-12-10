import { IsEnum } from 'class-validator';
import { UserRole } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateUserRoleDto {
  @ApiProperty({
    enum: UserRole,
    example: UserRole.PETUGAS,
    description: 'Role pengguna: MAHASISWA, PETUGAS, atau ADMIN.',
  })
  @IsEnum(UserRole)
  role!: UserRole;
}
