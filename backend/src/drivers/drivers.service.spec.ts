import { NotFoundException } from '@nestjs/common';
import type { CreateDriverDto } from './dto/driver.dto';
import { DriversRepository } from './drivers.repository';
import { DriversService } from './drivers.service';

const id = '507f1f77bcf86cd799439011';
const dto: CreateDriverDto = {
  firstName: 'Ana',
  lastName: 'Perez',
  birthdate: new Date('1990-01-01T00:00:00.000Z'),
  dni: '12345678',
  email: 'ana@example.com',
  phoneNumber: '+5491112345678',
};

describe('DriversService', () => {
  const repository = {
    create: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
    softDelete: jest.fn(),
  };
  const service = new DriversService(repository as unknown as DriversRepository);

  beforeEach(() => jest.clearAllMocks());

  it('delegates create and reads to the repository', async () => {
    repository.create.mockResolvedValue({ id, ...dto, isActive: true });
    repository.findAll.mockResolvedValue([]);
    repository.findById.mockResolvedValue({ id, ...dto, isActive: true });

    await expect(service.create(dto)).resolves.toMatchObject({ id });
    await expect(service.findAll()).resolves.toEqual([]);
    await expect(service.findOne(id)).resolves.toMatchObject({ id });
  });

  it('throws NotFound when read, edit or soft-delete miss an active driver', async () => {
    repository.findById.mockResolvedValue(null);
    repository.update.mockResolvedValue(null);
    repository.softDelete.mockResolvedValue(false);

    await expect(service.findOne(id)).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.update(id, { firstName: 'Anna' })).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.softDelete(id)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('returns the edited driver and completes soft-delete on success', async () => {
    repository.update.mockResolvedValue({ id, ...dto, firstName: 'Anna', isActive: true });
    repository.softDelete.mockResolvedValue(true);

    await expect(service.update(id, { firstName: 'Anna' })).resolves.toMatchObject({ firstName: 'Anna' });
    await expect(service.softDelete(id)).resolves.toBeUndefined();
  });
});
