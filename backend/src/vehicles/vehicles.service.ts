import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateVehicleDto, UpdateVehicleDto, VehicleView } from './dto/vehicle.dto';
import { VehiclesRepository } from './vehicles.repository';

@Injectable()
export class VehiclesService {
  constructor(private readonly repository: VehiclesRepository) {}

  create(data: CreateVehicleDto): Promise<VehicleView> {
    return this.repository.create(data);
  }

  findAll(): Promise<VehicleView[]> {
    return this.repository.findAll();
  }

  async findOne(id: string): Promise<VehicleView> {
    const vehicle = await this.repository.findById(id);
    if (!vehicle) {
      throw new NotFoundException(`Vehicle ${id} not found`);
    }
    return vehicle;
  }

  async update(id: string, data: UpdateVehicleDto): Promise<VehicleView> {
    const vehicle = await this.repository.update(id, data);
    if (!vehicle) {
      throw new NotFoundException(`Vehicle ${id} not found`);
    }
    return vehicle;
  }

  async softDelete(id: string): Promise<void> {
    const deleted = await this.repository.softDelete(id);
    if (!deleted) {
      throw new NotFoundException(`Vehicle ${id} not found`);
    }
  }
}
