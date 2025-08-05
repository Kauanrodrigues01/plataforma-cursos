import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsPhoneNumber,
  IsString,
  Length,
} from 'class-validator';
import { ValidationMessages } from 'src/common/messages/validation-messages';

export class BaseUserDto {
  @IsNotEmpty({ message: ValidationMessages.REQUIRED('nome') })
  @IsString({ message: ValidationMessages.REQUIRED('nome') })
  @Length(2, 100, {
    message: ValidationMessages.MIN_LENGTH('nome', 2),
  })
  @ApiProperty({ description: 'Nome do usuário', example: 'João Silva' })
  name: string;

  @IsNotEmpty({ message: ValidationMessages.REQUIRED('email') })
  @IsEmail({}, { message: ValidationMessages.EMAIL_INVALID })
  @ApiProperty({
    description: 'Email do usuário',
    example: 'joao.silva@example.com',
  })
  email: string;

  @IsNotEmpty({ message: ValidationMessages.REQUIRED('telefone') })
  @IsPhoneNumber('BR', { message: ValidationMessages.REQUIRED('telefone') })
  @ApiProperty({
    description: 'Telefone do usuário',
    example: '(11) 91234-5678',
  })
  phone_number: string;
}
