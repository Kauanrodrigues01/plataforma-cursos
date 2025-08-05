import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { ValidationMessages } from 'src/common/messages/validation-messages';
import { CreateUserDto } from './dto/create-user.dto';
import { createUserDtoFactory } from 'test/factories/create-user-dto.factory';
import { mockUserFactory } from 'test/factories/mock-user.factory';
import { UpdatePasswordDto, UpdateUserDto } from './dto/update-user.dto';
import { Prisma } from '@prisma/client';

describe('UsersService', () => {
  let service: UsersService;
  let prismaMock: {
    user: {
      findUnique: jest.Mock;
      create: jest.Mock;
      findMany: jest.Mock;
      update: jest.Mock;
    };
  };

  beforeEach(async () => {
    prismaMock = {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Service definition', () => {
    it('should be defined', () => {
      expect(service).toBeDefined();
    });
  });

  describe('ensureUserExists', () => {
    it('should return user if found', async () => {
      const user = { id: 1, name: 'Test User' };
      prismaMock.user.findUnique.mockResolvedValue(user);

      const result = await service.findOne(1);
      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
        where: { id: 1, isActive: true },
        select: service.userSelect,
      });
      expect(result).toEqual(user);
    });

    it('should throw NotFoundException if user not found', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      await expect(service.findOne(1)).rejects.toThrow(NotFoundException);
      await expect(service.findOne(1)).rejects.toThrow(
        ValidationMessages.USER.NOT_FOUND(1),
      );
    });
  });

  describe('create', () => {
    it('should create and return a user', async () => {
      const createUserDto: CreateUserDto = createUserDtoFactory();
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { passwordConfirm, ...data } = createUserDto;

      const createdUser = mockUserFactory();

      prismaMock.user.findUnique.mockResolvedValue(null);
      prismaMock.user.create.mockResolvedValue(createdUser);

      const result = await service.create(createUserDto);
      expect(prismaMock.user.create).toHaveBeenCalledWith({
        data,
        select: service.userSelect,
      });
      expect(result).toEqual(createdUser);
    });

    it('should throw BadRequestException if email already exists', async () => {
      const createUserDto: CreateUserDto = createUserDtoFactory();
      const existingUser = mockUserFactory({ email: createUserDto.email });

      prismaMock.user.findUnique.mockResolvedValue(existingUser);

      await expect(service.create(createUserDto)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.create(createUserDto)).rejects.toThrow(
        ValidationMessages.USER.EMAIL_ALREADY_EXISTS,
      );
    });
  });

  describe('findAll', () => {
    it('should return all active users', async () => {
      const users = [
        mockUserFactory({ id: 1, name: 'User1' }),
        mockUserFactory({ id: 2, name: 'User2' }),
      ];
      prismaMock.user.findMany.mockResolvedValue(users);

      const result = await service.findAll();

      expect(prismaMock.user.findMany).toHaveBeenCalledWith({
        where: { isActive: true },
        select: service.userSelect,
      });
      expect(result).toEqual(users);
    });
  });

  describe('update', () => {
    it('should update and return user when user exists', async () => {
      const id = 1;
      const updateUserDto: UpdateUserDto = { name: 'Updated User' };
      const existingUser = mockUserFactory({ id, name: 'Old User' });
      const updatedUser = mockUserFactory({ id, name: updateUserDto.name });

      prismaMock.user.findUnique.mockResolvedValue(existingUser);
      prismaMock.user.update.mockResolvedValue(updatedUser);

      const result = await service.update(id, updateUserDto);

      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
        where: { id, isActive: true },
        select: service.userSelect,
      });
      expect(prismaMock.user.update).toHaveBeenCalledWith({
        where: { id, isActive: true },
        data: updateUserDto,
        select: service.userSelect,
      });
      expect(result).toEqual(updatedUser);
    });

    it('should throw NotFoundException if user does not exist', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      await expect(service.update(1, { name: 'X' })).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('updatePassword', () => {
    const updatePasswordDto: UpdatePasswordDto = {
      currentPassword: 'oldpass',
      password: 'newpass',
      passwordConfirm: 'newpass',
    };

    it('should update password when current password matches', async () => {
      const id = 1;
      const userFromDb = mockUserFactory({ id, password: 'oldpass' });
      const updatedUser = mockUserFactory({ id, password: 'newpass' });

      prismaMock.user.findUnique.mockResolvedValue(userFromDb);
      prismaMock.user.update.mockResolvedValue(updatedUser);

      const result = await service.updatePassword(id, updatePasswordDto);

      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
        where: { id, isActive: true },
      });
      expect(prismaMock.user.update).toHaveBeenCalledWith({
        where: { id, isActive: true },
        data: { password: updatePasswordDto.password },
        select: service.userSelect,
      });
      expect(result).toEqual(updatedUser);
    });

    it('should throw NotFoundException if user not found', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      await expect(
        service.updatePassword(1, updatePasswordDto),
      ).rejects.toThrow(NotFoundException);
      await expect(
        service.updatePassword(1, updatePasswordDto),
      ).rejects.toThrow(ValidationMessages.USER.NOT_FOUND(1));
    });

    it('should throw BadRequestException if current password is incorrect', async () => {
      const userFromDb = { id: 1, password: 'incorrectpass' };
      prismaMock.user.findUnique.mockResolvedValue(userFromDb);

      await expect(
        service.updatePassword(1, updatePasswordDto),
      ).rejects.toThrow(BadRequestException);
      await expect(
        service.updatePassword(1, updatePasswordDto),
      ).rejects.toThrow(ValidationMessages.USER.CURRENT_PASSWORD_INCORRECT);
    });
  });

  describe('uploadAvatarImage', () => {
    const id = 1;
    const validFile = {
      mimetype: 'image/png',
      size: 1024, // 1KB
      filename: 'avatar.png',
      originalname: 'avatar.png',
    } as Express.Multer.File;

    it('should throw BadRequestException if file is not image', async () => {
      const invalidFile = {
        ...validFile,
        mimetype: 'text/plain',
      } as Express.Multer.File;

      await expect(service.uploadAvatarImage(id, invalidFile)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.uploadAvatarImage(id, invalidFile)).rejects.toThrow(
        ValidationMessages.IMAGE.INVALID_FORMAT,
      );
    });

    it('should throw BadRequestException if file size exceeds 5MB', async () => {
      const largeFile = {
        ...validFile,
        size: 6 * 1024 * 1024, // 6MB
      } as Express.Multer.File;
      await expect(service.uploadAvatarImage(id, largeFile)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.uploadAvatarImage(id, largeFile)).rejects.toThrow(
        ValidationMessages.IMAGE.MAX_SIZE(5),
      );
    });

    it('should update avatarUrl if file is valid', async () => {
      const existingUser = mockUserFactory({ id, avatarUrl: null });
      const updatedUser = mockUserFactory({ id });

      prismaMock.user.findUnique.mockResolvedValue(existingUser);
      prismaMock.user.update.mockImplementation((args: Prisma.UserUpdateArgs) =>
        Promise.resolve({ ...updatedUser, avatarUrl: args.data.avatarUrl }),
      );

      const result = await service.uploadAvatarImage(id, validFile);

      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
        where: { id, isActive: true },
        select: service.userSelect,
      });
      expect(prismaMock.user.update).toHaveBeenCalledWith({
        where: { id, isActive: true },
        data: expect.objectContaining({
          avatarUrl: expect.stringMatching(
            /^\/uploads\/avatars\/[a-f0-9-]+-avatar\.png$/,
          ) as string,
        }) as Prisma.UserUpdateInput,
        select: service.userSelect,
      });
      expect(result.avatarUrl).toMatch(
        /^\/uploads\/avatars\/[a-f0-9-]+-avatar\.png$/,
      );
    });
  });

  describe('removeAvatarImage', () => {
    it('should remove avatarUrl when user exists', async () => {
      const id = 1;
      const existingUser = mockUserFactory({ id, avatarUrl: 'oldAvatar.png' });
      const updatedUser = mockUserFactory({ id, avatarUrl: null });

      prismaMock.user.findUnique.mockResolvedValue(existingUser);
      prismaMock.user.update.mockResolvedValue(updatedUser);

      const result = await service.removeAvatarImage(id);

      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
        where: { id, isActive: true },
        select: service.userSelect,
      });
      expect(prismaMock.user.update).toHaveBeenCalledWith({
        where: { id, isActive: true },
        data: { avatarUrl: null },
        select: service.userSelect,
      });
      expect(result).toEqual(updatedUser);
    });

    it('should throw NotFoundException if user does not exist', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);
      await expect(service.removeAvatarImage(1)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.removeAvatarImage(1)).rejects.toThrow(
        ValidationMessages.USER.NOT_FOUND(1),
      );
    });
  });

  describe('remove', () => {
    it('should deactivate user when user exists', async () => {
      const id = 1;
      const existingUser = mockUserFactory({ id, isActive: true });
      const deletedUser = mockUserFactory({ id, isActive: false });

      prismaMock.user.findUnique.mockResolvedValue(existingUser);
      prismaMock.user.update.mockResolvedValue(deletedUser);

      const result = await service.remove(id);

      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
        where: { id, isActive: true },
        select: service.userSelect,
      });
      expect(prismaMock.user.update).toHaveBeenCalledWith({
        where: { id, isActive: true },
        data: { isActive: false },
        select: service.userSelect,
      });
      expect(result).toEqual(deletedUser);
    });

    it('should throw NotFoundException if user does not exist', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);
      await expect(service.remove(1)).rejects.toThrow(NotFoundException);
      await expect(service.remove(1)).rejects.toThrow(
        ValidationMessages.USER.NOT_FOUND(1),
      );
    });
  });
});
