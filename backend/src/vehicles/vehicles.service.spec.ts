import { NotFoundException } from '@nestjs/common';
import type { CreateVehicleDto } from './dto/vehicle.dto';
import { VehiclesRepository } from './vehicles.repository';
import { VehiclesService } from './vehicles.service';

const id = '507f1f77bcf86cd799439012';
const dto: CreateVehicleDto = {
  name: 'Linea 1',
  brand: 'Mercedes',
  model: 'Conecto',
  plate: 'AB123CD',
  maxPassengers: 42,
  color: 'blue',
};

describe('VehiclesService', () => {
  const repository = {
    create: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
    softDelete: jest.fn(),
  };
  const service = new VehiclesService(repository as unknown as VehiclesRepository);

  beforeEach(() => jest.clearAllMocks());

  it('delegates create and reads to the repository', async () => {
    repository.create.mockResolvedValue({ id, ...dto, isActive: true });
    repository.findAll.mockResolvedValue([]);
    repository.findById.mockResolvedValue({ id, ...dto, isActive: true });

    await expect(service.create(dto)).resolves.toMatchObject({ id });
    await expect(service.findAll()).resolves.toEqual([]);
    await expect(service.findOne(id)).resolves.toMatchObject({ id });
  });

  it('throws NotFound when read, edit or soft-delete miss an active vehicle', async () => {
    repository.findById.mockResolvedValue(null);
    repository.update.mockResolvedValue(null);
    repository.softDelete.mockResolvedValue(false);

    await expect(service.findOne(id)).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.update(id, { color: 'red' })).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.softDelete(id)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('returns the edited vehicle and completes soft-delete on success', async () => {
    repository.update.mockResolvedValue({ id, ...dto, color: 'red', isActive: true });
    repository.softDelete.mockResolvedValue(true);

    await expect(service.update(id, { color: 'red' })).resolves.toMatchObject({ color: 'red' });
    await expect(service.softDelete(id)).resolves.toBeUndefined();
  });
});
