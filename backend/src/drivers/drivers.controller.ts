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
  createDriverSchema,
  objectIdSchema,
  updateDriverSchema,
  DriverResponseDto,
  type CreateDriverDto,
  type DriverView,
  type UpdateDriverDto,
} from './dto/driver.dto';
import { DriversService } from './drivers.service';

@ApiTags('drivers')
@Controller('drivers')
export class DriversController {
  constructor(private readonly drivers: DriversService) {}

  @ApiOperation({ summary: 'Create a driver' })
  @ApiCreatedResponse({ type: DriverResponseDto, description: 'Driver created' })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  @Post()
  create(@Body({ schema: createDriverSchema }) data: CreateDriverDto): Promise<DriverView> {
    return this.drivers.create(data);
  }

  @ApiOperation({ summary: 'List active drivers' })
  @ApiOkResponse({ type: [DriverResponseDto], description: 'Active drivers' })
  @Get()
  findAll(): Promise<DriverView[]> {
    return this.drivers.findAll();
  }

  @ApiOperation({ summary: 'Get one active driver' })
  @ApiOkResponse({ type: DriverResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId' })
  @ApiNotFoundResponse({ description: 'Driver not found or deleted' })
  @Get(':id')
  findOne(@Param('id', { schema: objectIdSchema }) id: string): Promise<DriverView> {
    return this.drivers.findOne(id);
  }

  @ApiOperation({ summary: 'Edit an active driver' })
  @ApiOkResponse({ type: DriverResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId or request body' })
  @ApiNotFoundResponse({ description: 'Driver not found or deleted' })
  @Patch(':id')
  update(
    @Param('id', { schema: objectIdSchema }) id: string,
    @Body({ schema: updateDriverSchema }) data: UpdateDriverDto,
  ): Promise<DriverView> {
    return this.drivers.update(id, data);
  }

  @ApiOperation({ summary: 'Soft-delete a driver' })
  @ApiNoContentResponse({ description: 'Driver marked inactive' })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId' })
  @ApiNotFoundResponse({ description: 'Driver not found or deleted' })
  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', { schema: objectIdSchema }) id: string): Promise<void> {
    await this.drivers.softDelete(id);
  }
}
