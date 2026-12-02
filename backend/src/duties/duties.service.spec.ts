import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { DriversRepository } from '../drivers/drivers.repository';
import { RoutesRepository } from '../routes/routes.repository';
import { VehiclesRepository } from '../vehicles/vehicles.repository';
import type { CreateDutyDto } from './dto/duty.dto';
import { DutyOverlapError, DutiesRepository } from './duties.repository';
import { DutiesService } from './duties.service';

const id = '507f1f77bcf86cd799439014';
const dto: CreateDutyDto = {
  routeId: '507f1f77bcf86cd799439013',
  vehicleId: '507f1f77bcf86cd799439012',
  driverId: '507f1f77bcf86cd799439011',
  startAt: new Date('2026-01-01T08:00:00.000Z'),
  endAt: new Date('2026-01-01T10:00:00.000Z'),
};

describe('DutiesService', () => {
  const repository = {
    create: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
    softDelete: jest.fn(),
  };
  const referenced = {
    findById: jest.fn().mockResolvedValue({ id: 'exists' }),
  };
  const service = new DutiesService(
    repository as unknown as DutiesRepository,
    referenced as unknown as DriversRepository,
    referenced as unknown as VehiclesRepository,
    referenced as unknown as RoutesRepository,
  );

  beforeEach(() => {
    jest.clearAllMocks();
    referenced.findById.mockResolvedValue({ id: 'exists' });
  });

  it('validates references and delegates create and reads', async () => {
    repository.create.mockResolvedValue({ id, ...dto, isActive: true });
    repository.findAll.mockResolvedValue([]);
    repository.findById.mockResolvedValue({ id, ...dto, isActive: true });

    await expect(service.create(dto)).resolves.toMatchObject({ id });
    expect(referenced.findById).toHaveBeenCalledTimes(6);
    await expect(service.findAll()).resolves.toEqual([]);
    await expect(service.findOne(id)).resolves.toMatchObject({ id });
  });

  it('enriches the list with route, vehicle and driver names', async () => {
    const routeRefs = { findById: jest.fn().mockResolvedValue({ name: 'Ruta Norte' }) };
    const vehicleRefs = { findById: jest.fn().mockResolvedValue({ name: 'Kangoo 01' }) };
    const driverRefs = { findById: jest.fn().mockResolvedValue({ firstName: 'Carlos', lastName: 'Ramírez' }) };
    const enrichedService = new DutiesService(
      repository as unknown as DutiesRepository,
      driverRefs as unknown as DriversRepository,
      vehicleRefs as unknown as VehiclesRepository,
      routeRefs as unknown as RoutesRepository,
    );
    repository.findAll.mockResolvedValue([{ id, ...dto, isActive: true }]);

    await expect(enrichedService.findAll()).resolves.toEqual([
      expect.objectContaining({
        routeName: 'Ruta Norte',
        vehicleName: 'Kangoo 01',
        driverName: 'Carlos Ramírez',
      }),
    ]);
    expect(routeRefs.findById).toHaveBeenCalledWith(dto.routeId);
    expect(vehicleRefs.findById).toHaveBeenCalledWith(dto.vehicleId);
    expect(driverRefs.findById).toHaveBeenCalledWith(dto.driverId);
  });

  it('rejects a duty that references a missing driver, vehicle or route', async () => {
    referenced.findById.mockResolvedValue(null);
    await expect(service.create(dto)).rejects.toBeInstanceOf(BadRequestException);
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('maps an overlap to 409 Conflict', async () => {
    repository.create.mockRejectedValue(new DutyOverlapError('vehicle'));
    await expect(service.create(dto)).rejects.toBeInstanceOf(ConflictException);
  });

  it('throws NotFound when read, edit or soft-delete miss an active duty', async () => {
    repository.findById.mockResolvedValue(null);
    repository.update.mockResolvedValue(null);
    repository.softDelete.mockResolvedValue(false);

    await expect(service.findOne(id)).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.update(id, { driverId: dto.driverId })).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.softDelete(id)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('returns the edited duty and completes soft-delete on success', async () => {
    repository.update.mockResolvedValue({ id, ...dto, isActive: true });
    repository.softDelete.mockResolvedValue(true);

    await expect(service.update(id, { driverId: dto.driverId })).resolves.toMatchObject({ id });
    await expect(service.softDelete(id)).resolves.toBeUndefined();
  });
});
