import { NotFoundException } from '@nestjs/common';
import type { CreateRouteDto } from './dto/route.dto';
import { RoutesRepository } from './routes.repository';
import { RoutesService } from './routes.service';

const id = '507f1f77bcf86cd799439013';
const dto: CreateRouteDto = {
  name: 'Centro',
  points: [
    { x: -34.6, y: -58.38 },
    { x: -34.62, y: -58.4 },
  ],
};

describe('RoutesService', () => {
  const repository = {
    create: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
    softDelete: jest.fn(),
  };
  const service = new RoutesService(repository as unknown as RoutesRepository);

  beforeEach(() => jest.clearAllMocks());

  it('delegates create and reads to the repository', async () => {
    repository.create.mockResolvedValue({ id, ...dto, isActive: true });
    repository.findAll.mockResolvedValue([]);
    repository.findById.mockResolvedValue({ id, ...dto, isActive: true });

    await expect(service.create(dto)).resolves.toMatchObject({ id });
    await expect(service.findAll()).resolves.toEqual([]);
    await expect(service.findOne(id)).resolves.toMatchObject({ id });
  });

  it('throws NotFound when read, edit or soft-delete miss an active route', async () => {
    repository.findById.mockResolvedValue(null);
    repository.update.mockResolvedValue(null);
    repository.softDelete.mockResolvedValue(false);

    await expect(service.findOne(id)).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.update(id, { name: 'Centro 2' })).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.softDelete(id)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('returns the edited route and completes soft-delete on success', async () => {
    repository.update.mockResolvedValue({ id, ...dto, name: 'Centro 2', isActive: true });
    repository.softDelete.mockResolvedValue(true);

    await expect(service.update(id, { name: 'Centro 2' })).resolves.toMatchObject({ name: 'Centro 2' });
    await expect(service.softDelete(id)).resolves.toBeUndefined();
  });
});
