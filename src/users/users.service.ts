import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdatePasswordDto, UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { ValidationMessages } from 'src/common/messages/validation-messages';
import { randomUUID } from 'crypto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  readonly userSelect = {
    id: true,
    name: true,
    email: true,
    phone_number: true,
    role: true,
    isActive: true,
    isVerified: true,
    avatarUrl: true,
    createdAt: true,
    updatedAt: true,
  };

  /** Verifica existência do usuário pelo ID e retorna apenas o select definido */
  private async ensureUserExists(id: number): Promise<UserResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { id, isActive: true },
      select: this.userSelect,
    });

    if (!user) {
      throw new NotFoundException(ValidationMessages.USER.NOT_FOUND(id));
    }

    return user;
  }

  async create(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordConfirm, ...data } = createUserDto;

    const existingUser = await this.prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new BadRequestException(
        ValidationMessages.USER.EMAIL_ALREADY_EXISTS,
      );
    }

    const user = await this.prisma.user.create({
      data,
      select: this.userSelect,
    });

    return user;
  }

  async findAll(): Promise<UserResponseDto[]> {
    return this.prisma.user.findMany({
      where: { isActive: true },
      select: this.userSelect,
    });
  }

  async findOne(id: number): Promise<UserResponseDto> {
    return this.ensureUserExists(id);
  }

  async update(
    id: number,
    updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    await this.ensureUserExists(id);

    const user = await this.prisma.user.update({
      where: { id, isActive: true },
      data: updateUserDto,
      select: this.userSelect,
    });

    return user;
  }

  async updatePassword(
    id: number,
    updatePasswordDto: UpdatePasswordDto,
  ): Promise<UserResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { id, isActive: true },
    });

    if (!user) {
      throw new NotFoundException(ValidationMessages.USER.NOT_FOUND(id));
    }

    const { currentPassword, password } = updatePasswordDto;

    if (user.password !== currentPassword) {
      throw new BadRequestException(
        ValidationMessages.USER.CURRENT_PASSWORD_INCORRECT,
      );
    }

    return await this.prisma.user.update({
      where: { id, isActive: true },
      data: { password },
      select: this.userSelect,
    });
  }

  async uploadAvatarImage(
    id: number,
    file: Express.Multer.File,
  ): Promise<UserResponseDto> {
    if (!file.mimetype.startsWith('image/')) {
      throw new BadRequestException(ValidationMessages.IMAGE.INVALID_FORMAT);
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new BadRequestException(ValidationMessages.IMAGE.MAX_SIZE(5));
    }

    const avatarUrl = `/uploads/avatars/${randomUUID()}-${file.originalname}`;

    await this.ensureUserExists(id);

    const updatedUser = await this.prisma.user.update({
      where: { id, isActive: true },
      data: { avatarUrl },
      select: this.userSelect,
    });

    return updatedUser;
  }

  async removeAvatarImage(id: number): Promise<UserResponseDto> {
    await this.ensureUserExists(id);

    const updatedUser = await this.prisma.user.update({
      where: { id, isActive: true },
      data: { avatarUrl: null },
      select: this.userSelect,
    });

    return updatedUser;
  }

  async remove(id: number): Promise<UserResponseDto> {
    await this.ensureUserExists(id);

    const deletedUser = await this.prisma.user.update({
      where: { id, isActive: true },
      data: { isActive: false },
      select: this.userSelect,
    });

    return deletedUser;
  }
}
