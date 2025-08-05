import { IsNotEmpty, IsString, MinLength, Validate } from 'class-validator';
import { BaseUserDto } from './base-user.dto';
import { ValidationMessages } from 'src/common/messages/validation-messages';
import { PasswordsMatch } from 'src/common/validators/passwords-match.validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto extends BaseUserDto {
  @IsNotEmpty({ message: ValidationMessages.REQUIRED('senha') })
  @IsString({ message: ValidationMessages.REQUIRED('senha') })
  @MinLength(6, { message: ValidationMessages.MIN_LENGTH('senha', 6) })
  @ApiProperty({ description: 'Senha do usuário', example: 'senha123' })
  password: string;

  @IsNotEmpty({ message: ValidationMessages.REQUIRED('confirmação de senha') })
  @IsString({ message: ValidationMessages.REQUIRED('confirmação de senha') })
  @Validate(PasswordsMatch)
  @ApiProperty({
    description: 'Confirmação da senha do usuário',
    example: 'senha123',
  })
  passwordConfirm: string;
}
