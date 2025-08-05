import { Role } from '@prisma/client';
import { pt_BR, Faker } from '@faker-js/faker';
import { User } from '@prisma/client';

const faker = new Faker({ locale: [pt_BR] });

export function mockUserFactory(overrides: Partial<User> = {}): User {
  return {
    id: faker.number.int({ min: 1 }),
    name: faker.person.fullName(),
    email: faker.internet.email(),
    phone_number: faker.phone.number(),
    password: faker.internet.password({ length: 10 }),
    role: Role.STUDENT,
    isActive: true,
    isVerified: false,
    avatarUrl: faker.image.avatar(),
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}
