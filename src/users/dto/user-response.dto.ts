import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class UserResponseDto {
  @ApiProperty({ example: 1, description: 'Identificador único do usuário' })
  id: number;

  @ApiProperty({
    example: 'João Silva',
    description: 'Nome completo do usuário',
  })
  name: string;

  @ApiProperty({
    example: 'joao@email.com',
    description: 'Endereço de e-mail do usuário',
  })
  email: string;

  @ApiProperty({
    example: '+5581999999999',
    description: 'Número de telefone do usuário',
  })
  phone_number: string;

  @ApiProperty({
    enum: Role,
    default: Role.STUDENT,
    description: 'Papel do usuário no sistema (STUDENT, INSTRUCTOR ou ADMIN)',
  })
  role: Role;

  @ApiProperty({ example: true, description: 'Indica se o usuário está ativo' })
  isActive: boolean;

  @ApiProperty({
    example: false,
    description: 'Indica se o usuário confirmou/verificou a conta',
  })
  isVerified: boolean;

  @ApiProperty({
    example: 'https://example.com/avatar.jpg',
    required: false,
    description: 'URL do avatar do usuário (opcional)',
  })
  avatarUrl: string | null;

  @ApiProperty({
    example: '2025-08-04T22:17:00.123Z',
    description: 'Data e hora em que o usuário foi criado',
  })
  createdAt: Date;

  @ApiProperty({
    example: '2025-08-04T22:18:30.456Z',
    description: 'Data e hora da última atualização do usuário',
  })
  updatedAt: Date;
}
