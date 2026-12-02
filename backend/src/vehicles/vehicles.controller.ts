import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import {
  createVehicleSchema,
  updateVehicleSchema,
  vehicleObjectIdSchema,
  VehicleResponseDto,
  type CreateVehicleDto,
  type UpdateVehicleDto,
  type VehicleView,
} from './dto/vehicle.dto';
import { VehiclesService } from './vehicles.service';

@ApiTags('vehicles')
@Controller('vehicles')
export class VehiclesController {
  constructor(private readonly vehicles: VehiclesService) {}

  @ApiOperation({ summary: 'Create a vehicle' })
  @ApiCreatedResponse({ type: VehicleResponseDto, description: 'Vehicle created' })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  @Post()
  create(@Body({ schema: createVehicleSchema }) data: CreateVehicleDto): Promise<VehicleView> {
    return this.vehicles.create(data);
  }

  @ApiOperation({ summary: 'List active vehicles' })
  @ApiOkResponse({ type: [VehicleResponseDto], description: 'Active vehicles' })
  @Get()
  findAll(): Promise<VehicleView[]> {
    return this.vehicles.findAll();
  }

  @ApiOperation({ summary: 'Get one active vehicle' })
  @ApiOkResponse({ type: VehicleResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId' })
  @ApiNotFoundResponse({ description: 'Vehicle not found or deleted' })
  @Get(':id')
  findOne(@Param('id', { schema: vehicleObjectIdSchema }) id: string): Promise<VehicleView> {
    return this.vehicles.findOne(id);
  }

  @ApiOperation({ summary: 'Edit an active vehicle' })
  @ApiOkResponse({ type: VehicleResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId or request body' })
  @ApiNotFoundResponse({ description: 'Vehicle not found or deleted' })
  @Patch(':id')
  update(
    @Param('id', { schema: vehicleObjectIdSchema }) id: string,
    @Body({ schema: updateVehicleSchema }) data: UpdateVehicleDto,
  ): Promise<VehicleView> {
    return this.vehicles.update(id, data);
  }

  @ApiOperation({ summary: 'Soft-delete a vehicle' })
  @ApiNoContentResponse({ description: 'Vehicle marked inactive' })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId' })
  @ApiNotFoundResponse({ description: 'Vehicle not found or deleted' })
  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', { schema: vehicleObjectIdSchema }) id: string): Promise<void> {
    await this.vehicles.softDelete(id);
  }
}
