import type { CreateDriverDto, DriverView, UpdateDriverDto } from './dto/driver.dto';

export abstract class DriversRepository {
  abstract create(data: CreateDriverDto): Promise<DriverView>;
  abstract findAll(): Promise<DriverView[]>;
  abstract findById(id: string): Promise<DriverView | null>;
  abstract update(id: string, data: UpdateDriverDto): Promise<DriverView | null>;
  abstract softDelete(id: string): Promise<boolean>;
}
