import { PrismaService } from './prisma.service';

describe('PrismaService', () => {
  let service: PrismaService;

  beforeEach(() => {
    service = new PrismaService();

    service.$connect = jest.fn().mockResolvedValue(undefined);
    service.$disconnect = jest.fn().mockResolvedValue(undefined);
  });

  it('should call $connect on onModuleInit', async () => {
    await service.onModuleInit();
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(service.$connect).toHaveBeenCalled();
  });

  it('should call $disconnect on onModuleDestroy', async () => {
    await service.onModuleDestroy();
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(service.$disconnect).toHaveBeenCalled();
  });
});
