import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  ParseIntPipe,
  UseInterceptors,
  UploadedFile,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiBody,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto, UpdatePasswordDto } from './dto/update-user.dto';
import { UsersService } from './users.service';
import { UserResponseDto } from './dto/user-response.dto';
import {
  ApiBadRequestResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
} from 'src/common/swagger/decorators/api-exceptions-response.decorators';
import { ValidationMessages } from 'src/common/messages/validation-messages';
import { ApiFile } from 'src/common/swagger/decorators/api-file.decorator';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Criar um novo usuário' })
  @ApiBody({ type: CreateUserDto })
  @ApiCreatedResponse({ type: UserResponseDto })
  @ApiBadRequestResponse({ message: [ValidationMessages.EMAIL_INVALID] })
  @ApiInternalServerErrorResponse()
  async create(@Body() createUserDto: CreateUserDto): Promise<UserResponseDto> {
    return this.usersService.create(createUserDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos os usuários ativos' })
  @ApiOkResponse({ type: UserResponseDto, isArray: true })
  @ApiInternalServerErrorResponse()
  async findAll(): Promise<UserResponseDto[]> {
    return this.usersService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar usuário por ID' })
  @ApiOkResponse({ type: UserResponseDto, description: 'Usuário encontrado' })
  @ApiNotFoundResponse({
    message: ValidationMessages.USER.NOT_FOUND(1),
    description: 'Usuário não encontrado',
  })
  @ApiInternalServerErrorResponse()
  async findOne(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<UserResponseDto> {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar usuário por ID' })
  @ApiOkResponse({ type: UserResponseDto, description: 'Usuário atualizado' })
  @ApiNotFoundResponse({
    message: ValidationMessages.USER.NOT_FOUND(1),
    description: 'Usuário não encontrado',
  })
  @ApiBadRequestResponse({
    message: ValidationMessages.USER.EMAIL_ALREADY_EXISTS,
    description: 'Email já cadastrado',
  })
  @ApiInternalServerErrorResponse()
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    return this.usersService.update(id, updateUserDto);
  }

  @Patch(':id/password')
  @ApiOperation({ summary: 'Atualizar senha do usuário' })
  @ApiOkResponse({
    type: UserResponseDto,
    description: 'Senha atualizada com sucesso',
  })
  @ApiBadRequestResponse({
    message: [ValidationMessages.USER.PASSWORD_MISMATCH],
    description: 'Senha atual incorreta ou dados inválidos',
  })
  @ApiNotFoundResponse({
    message: ValidationMessages.USER.NOT_FOUND(1),
    description: 'Usuário não encontrado',
  })
  @ApiInternalServerErrorResponse()
  async updatePassword(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePasswordDto: UpdatePasswordDto,
  ): Promise<UserResponseDto> {
    return this.usersService.updatePassword(id, updatePasswordDto);
  }

  @Patch(':id/avatar-image')
  @ApiOperation({ summary: 'Atualizar avatar do usuário' })
  @UseInterceptors(FileInterceptor('file'))
  @ApiFile({ fieldName: 'file', required: true })
  @ApiOkResponse({
    type: UserResponseDto,
    description: 'Avatar atualizado com sucesso',
  })
  @ApiBadRequestResponse({
    message: ValidationMessages.IMAGE.INVALID_FORMAT,
    description: 'Arquivo inválido ou muito grande',
  })
  @ApiNotFoundResponse({
    message: ValidationMessages.USER.NOT_FOUND(1),
    description: 'Usuário não encontrado',
  })
  async uploadAvatar(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<UserResponseDto> {
    return this.usersService.uploadAvatarImage(id, file);
  }

  @Delete(':id/avatar-image')
  @ApiOperation({ summary: 'Remover avatar do usuário' })
  @ApiOkResponse({
    type: UserResponseDto,
    description: 'Avatar removido com sucesso',
  })
  @ApiNotFoundResponse({
    message: ValidationMessages.USER.NOT_FOUND(1),
    description: 'Usuário não encontrado',
  })
  @ApiInternalServerErrorResponse()
  async removeAvatar(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<UserResponseDto> {
    return this.usersService.removeAvatarImage(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Desativar usuário por ID' })
  @ApiNoContentResponse({ description: 'Usuário desativado com sucesso' })
  @ApiNotFoundResponse({
    message: ValidationMessages.USER.NOT_FOUND(1),
    description: 'Usuário não encontrado',
  })
  @ApiInternalServerErrorResponse()
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.usersService.remove(id);
  }
}
