import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import {
  createDriverSchema,
  objectIdSchema,
  updateDriverSchema,
  type CreateDriverDto,
  type DriverView,
  type UpdateDriverDto,
} from './dto/driver.dto';
import { DriversService } from './drivers.service';

@Controller('drivers')
export class DriversController {
  constructor(private readonly drivers: DriversService) {}

  @Post()
  create(@Body({ schema: createDriverSchema }) data: CreateDriverDto): Promise<DriverView> {
    return this.drivers.create(data);
  }

  @Get()
  findAll(): Promise<DriverView[]> {
    return this.drivers.findAll();
  }

  @Get(':id')
  findOne(@Param('id', { schema: objectIdSchema }) id: string): Promise<DriverView> {
    return this.drivers.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', { schema: objectIdSchema }) id: string,
    @Body({ schema: updateDriverSchema }) data: UpdateDriverDto,
  ): Promise<DriverView> {
    return this.drivers.update(id, data);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', { schema: objectIdSchema }) id: string): Promise<void> {
    await this.drivers.softDelete(id);
  }
}
