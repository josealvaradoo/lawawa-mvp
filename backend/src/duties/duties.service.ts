import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DriversRepository } from '../drivers/drivers.repository';
import { RoutesRepository } from '../routes/routes.repository';
import { VehiclesRepository } from '../vehicles/vehicles.repository';
import type { CreateDutyDto, DutyView, UpdateDutyDto } from './dto/duty.dto';
import { DutyOverlapError, DutiesRepository } from './duties.repository';

@Injectable()
export class DutiesService {
  constructor(
    private readonly repository: DutiesRepository,
    private readonly drivers: DriversRepository,
    private readonly vehicles: VehiclesRepository,
    private readonly routes: RoutesRepository,
  ) {}

  private async assertReferencesExist(data: Partial<CreateDutyDto>): Promise<void> {
    const checks: Promise<unknown>[] = [];
    if (data.driverId) checks.push(this.drivers.findById(data.driverId));
    if (data.vehicleId) checks.push(this.vehicles.findById(data.vehicleId));
    if (data.routeId) checks.push(this.routes.findById(data.routeId));
    const results = await Promise.all(checks);
    if (results.some((result) => !result)) {
      throw new BadRequestException('Referenced driver, vehicle or route does not exist');
    }
  }

  private mapOverlap(error: unknown): never {
    if (error instanceof DutyOverlapError) {
      throw new ConflictException(error.message);
    }
    throw error;
  }

  private async withNames(duty: DutyView): Promise<DutyView> {
    const [driver, vehicle, route] = await Promise.all([
      this.drivers.findById(duty.driverId),
      this.vehicles.findById(duty.vehicleId),
      this.routes.findById(duty.routeId),
    ]);

    return {
      ...duty,
      routeName: route?.name ?? '',
      vehicleName: vehicle?.name ?? '',
      driverName: driver ? `${driver.firstName} ${driver.lastName}` : '',
    };
  }

  async create(data: CreateDutyDto): Promise<DutyView> {
    try {
      await this.assertReferencesExist(data);
      const duty = await this.repository.create(data);
      return await this.withNames(duty);
    } catch (error) {
      this.mapOverlap(error);
    }
  }

  async findAll(): Promise<DutyView[]> {
    const duties = await this.repository.findAll();
    return Promise.all(duties.map((duty) => this.withNames(duty)));
  }

  async findOne(id: string): Promise<DutyView> {
    const duty = await this.repository.findById(id);
    if (!duty) {
      throw new NotFoundException(`Duty ${id} not found`);
    }
    return this.withNames(duty);
  }

  async update(id: string, data: UpdateDutyDto): Promise<DutyView> {
    await this.assertReferencesExist(data);
    try {
      const duty = await this.repository.update(id, data);
      if (!duty) {
        throw new NotFoundException(`Duty ${id} not found`);
      }
      return this.withNames(duty);
    } catch (error) {
      this.mapOverlap(error);
    }
  }

  async softDelete(id: string): Promise<void> {
    const deleted = await this.repository.softDelete(id);
    if (!deleted) {
      throw new NotFoundException(`Duty ${id} not found`);
    }
  }
}
