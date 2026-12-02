import type { CreateVehicleDto, UpdateVehicleDto, VehicleView } from './dto/vehicle.dto';

export abstract class VehiclesRepository {
  abstract create(data: CreateVehicleDto): Promise<VehicleView>;
  abstract findAll(): Promise<VehicleView[]>;
  abstract findById(id: string): Promise<VehicleView | null>;
  abstract update(id: string, data: UpdateVehicleDto): Promise<VehicleView | null>;
  abstract softDelete(id: string): Promise<boolean>;
}
