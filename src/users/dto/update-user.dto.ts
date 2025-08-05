import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength, Validate } from 'class-validator';
import { ValidationMessages } from 'src/common/messages/validation-messages';
import { PasswordsMatch } from 'src/common/validators/passwords-match.validator';

import { BaseUserDto } from './base-user.dto';

export class UpdateUserDto extends PartialType(BaseUserDto) {}

export class UpdatePasswordDto {
  @IsNotEmpty({ message: ValidationMessages.REQUIRED('senha atual') })
  @IsString()
  @ApiProperty({ description: 'Senha atual do usuário', example: 'senha123' })
  currentPassword: string;

  @IsNotEmpty({ message: ValidationMessages.REQUIRED('nova senha') })
  @IsString()
  @MinLength(6, { message: ValidationMessages.MIN_LENGTH('nova senha', 6) })
  @ApiProperty({
    description: 'Nova senha do usuário',
    example: 'novaSenha123',
  })
  password: string;

  @IsNotEmpty({
    message: ValidationMessages.REQUIRED('confirmação de nova senha'),
  })
  @IsString()
  @Validate(PasswordsMatch)
  @ApiProperty({
    description: 'Confirmação da nova senha do usuário',
    example: 'novaSenha123',
  })
  passwordConfirm: string;
}
