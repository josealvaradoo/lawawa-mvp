import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import {
  createVehicleSchema,
  updateVehicleSchema,
  vehicleObjectIdSchema,
  type CreateVehicleDto,
  type UpdateVehicleDto,
  type VehicleView,
} from './dto/vehicle.dto';
import { VehiclesService } from './vehicles.service';

@Controller('vehicles')
export class VehiclesController {
  constructor(private readonly vehicles: VehiclesService) {}

  @Post()
  create(@Body({ schema: createVehicleSchema }) data: CreateVehicleDto): Promise<VehicleView> {
    return this.vehicles.create(data);
  }

  @Get()
  findAll(): Promise<VehicleView[]> {
    return this.vehicles.findAll();
  }

  @Get(':id')
  findOne(@Param('id', { schema: vehicleObjectIdSchema }) id: string): Promise<VehicleView> {
    return this.vehicles.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', { schema: vehicleObjectIdSchema }) id: string,
    @Body({ schema: updateVehicleSchema }) data: UpdateVehicleDto,
  ): Promise<VehicleView> {
    return this.vehicles.update(id, data);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', { schema: vehicleObjectIdSchema }) id: string): Promise<void> {
    await this.vehicles.softDelete(id);
  }
}
