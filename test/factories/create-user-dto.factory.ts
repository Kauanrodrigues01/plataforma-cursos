import { pt_BR, Faker } from '@faker-js/faker';
import { CreateUserDto } from 'src/users/dto/create-user.dto';

const faker = new Faker({ locale: [pt_BR] });

export function createUserDtoFactory(
  overrides: Partial<CreateUserDto> = {},
): CreateUserDto {
  const password = faker.internet.password({ length: 8 });

  return {
    name: faker.person.fullName(),
    email: faker.internet.email(),
    phone_number: faker.phone.number(),
    password,
    passwordConfirm: password,
    ...overrides,
  };
}
