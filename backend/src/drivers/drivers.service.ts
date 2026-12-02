import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateDriverDto, DriverView, UpdateDriverDto } from './dto/driver.dto';
import { DriversRepository } from './drivers.repository';

@Injectable()
export class DriversService {
  constructor(private readonly repository: DriversRepository) {}

  create(data: CreateDriverDto): Promise<DriverView> {
    return this.repository.create(data);
  }

  findAll(): Promise<DriverView[]> {
    return this.repository.findAll();
  }

  async findOne(id: string): Promise<DriverView> {
    const driver = await this.repository.findById(id);
    if (!driver) {
      throw new NotFoundException(`Driver ${id} not found`);
    }
    return driver;
  }

  async update(id: string, data: UpdateDriverDto): Promise<DriverView> {
    const driver = await this.repository.update(id, data);
    if (!driver) {
      throw new NotFoundException(`Driver ${id} not found`);
    }
    return driver;
  }

  async softDelete(id: string): Promise<void> {
    const deleted = await this.repository.softDelete(id);
    if (!deleted) {
      throw new NotFoundException(`Driver ${id} not found`);
    }
  }
}
