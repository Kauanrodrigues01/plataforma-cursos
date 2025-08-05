import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { createUserDtoFactory } from 'test/factories/create-user-dto.factory';
import { mockUserFactory } from 'test/factories/mock-user.factory';
import { UpdatePasswordDto, UpdateUserDto } from './dto/update-user.dto';

describe('UsersController', () => {
  let controller: UsersController;

  const usersServiceMock = {
    ensureUserExists: jest.fn(),
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    updatePassword: jest.fn(),
    remove: jest.fn(),
    uploadAvatarImage: jest.fn(),
    removeAvatarImage: jest.fn(),
  };

  beforeEach(() => {
    controller = new UsersController(
      usersServiceMock as unknown as UsersService,
    );

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should call usersService.create and return the created user', async () => {
      const createUserDto: CreateUserDto = createUserDtoFactory();
      const createdUser = mockUserFactory({
        id: 1,
        email: createUserDto.email,
      });

      usersServiceMock.create.mockResolvedValue(createdUser);

      const result = await controller.create(createUserDto);

      expect(usersServiceMock.create).toHaveBeenCalledWith(createUserDto);
      expect(result).toEqual(createdUser);
    });
  });

  describe('findAll', () => {
    it('should call usersService.findAll and return an array of users', async () => {
      const users = [mockUserFactory({ id: 1 }), mockUserFactory({ id: 2 })];

      usersServiceMock.findAll.mockResolvedValue(users);

      const result = await controller.findAll();

      expect(usersServiceMock.findAll).toHaveBeenCalled();
      expect(result).toEqual(users);
    });
  });

  describe('findOne', () => {
    it('should call usersService.findOne with id and return the user', async () => {
      const id = 1;
      const user = mockUserFactory({ id });

      usersServiceMock.findOne.mockResolvedValue(user);

      const result = await controller.findOne(id);

      expect(usersServiceMock.findOne).toHaveBeenCalledWith(id);
      expect(result).toEqual(user);
    });
  });

  describe('update', () => {
    it('should call usersService.update with id and dto and return updated user', async () => {
      const id = 1;
      const updateUserDto: UpdateUserDto = createUserDtoFactory();
      const updatedUser = mockUserFactory({ id, ...updateUserDto });

      usersServiceMock.update.mockResolvedValue(updatedUser);

      const result = await controller.update(id, updateUserDto);

      expect(usersServiceMock.update).toHaveBeenCalledWith(id, updateUserDto);
      expect(result).toEqual(updatedUser);
    });
  });

  describe('updatePassword', () => {
    it('should call usersService.updatePassword with id and dto and return updated user', async () => {
      const id = 1;
      const updatePasswordDto: UpdatePasswordDto = {
        currentPassword: 'oldPassword123',
        password: 'newPassword123',
        passwordConfirm: 'newPassword123',
      };
      const updatedUser = mockUserFactory({
        id,
        password: updatePasswordDto.password,
      });

      usersServiceMock.updatePassword.mockResolvedValue(updatedUser);

      const result = await controller.updatePassword(id, updatePasswordDto);

      expect(usersServiceMock.updatePassword).toHaveBeenCalledWith(
        id,
        updatePasswordDto,
      );
      expect(result).toEqual(updatedUser);
    });
  });

  describe('remove', () => {
    it('should call usersService.remove with id and return success', async () => {
      const id = 1;
      const deletedUser = mockUserFactory({ id });

      usersServiceMock.remove.mockResolvedValue(deletedUser);

      const result = await controller.remove(id);

      expect(usersServiceMock.remove).toHaveBeenCalledWith(id);
      expect(result).toEqual(undefined);
    });
  });

  describe('uploadAvatar', () => {
    it('should call usersService.uploadAvatar with id and file and return updated user', async () => {
      const id = 1;
      const file = { originalname: 'avatar.png' } as Express.Multer.File;
      const updatedUser = mockUserFactory({
        id,
        avatarUrl: '/uploads/avatars/uuid-avatar.png',
      });

      usersServiceMock.uploadAvatarImage.mockResolvedValue(updatedUser);

      const result = await controller.uploadAvatar(id, file);

      expect(usersServiceMock.uploadAvatarImage).toHaveBeenCalledWith(id, file);
      expect(result).toEqual(updatedUser);
    });
  });

  describe('removeAvatarImage', () => {
    it('should call usersService.removeAvatarImage with id and return success', async () => {
      const id = 1;
      const updatedUser = mockUserFactory({
        id,
        avatarUrl: null,
      });

      usersServiceMock.removeAvatarImage.mockResolvedValue(updatedUser);

      const result = await controller.removeAvatar(id);

      expect(usersServiceMock.removeAvatarImage).toHaveBeenCalledWith(id);
      expect(result).toEqual(updatedUser);
    });
  });

  // Exemplo básico de teste de erro para o método findOne
  describe('findOne error', () => {
    it('should throw if usersService.findOne throws', async () => {
      const id = 999;

      usersServiceMock.findOne.mockRejectedValue(new Error('DB Error'));

      await expect(controller.findOne(id)).rejects.toThrow('DB Error');
      expect(usersServiceMock.findOne).toHaveBeenCalledWith(id);
    });
  });
});
