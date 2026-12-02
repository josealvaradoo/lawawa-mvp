import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import {
  createDutySchema,
  dutyObjectIdSchema,
  updateDutySchema,
  DutyResponseDto,
  type CreateDutyDto,
  type DutyView,
  type UpdateDutyDto,
} from './dto/duty.dto';
import { DutiesService } from './duties.service';

@ApiTags('duties')
@Controller('duties')
export class DutiesController {
  constructor(private readonly duties: DutiesService) {}

  @ApiOperation({ summary: 'Assign a duty to a vehicle and driver' })
  @ApiCreatedResponse({ type: DutyResponseDto, description: 'Duty assigned' })
  @ApiBadRequestResponse({ description: 'Invalid body or missing reference' })
  @ApiConflictResponse({ description: 'Vehicle or driver already has an overlapping duty' })
  @Post()
  create(@Body({ schema: createDutySchema }) data: CreateDutyDto): Promise<DutyView> {
    return this.duties.create(data);
  }

  @ApiOperation({ summary: 'List active duties' })
  @ApiOkResponse({ type: [DutyResponseDto], description: 'Active duties' })
  @Get()
  findAll(): Promise<DutyView[]> {
    return this.duties.findAll();
  }

  @ApiOperation({ summary: 'Get one active duty' })
  @ApiOkResponse({ type: DutyResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId' })
  @ApiNotFoundResponse({ description: 'Duty not found or deleted' })
  @Get(':id')
  findOne(@Param('id', { schema: dutyObjectIdSchema }) id: string): Promise<DutyView> {
    return this.duties.findOne(id);
  }

  @ApiOperation({ summary: 'Edit an active duty' })
  @ApiOkResponse({ type: DutyResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId, body or reference' })
  @ApiNotFoundResponse({ description: 'Duty not found or deleted' })
  @ApiConflictResponse({ description: 'Vehicle or driver already has an overlapping duty' })
  @Patch(':id')
  update(
    @Param('id', { schema: dutyObjectIdSchema }) id: string,
    @Body({ schema: updateDutySchema }) data: UpdateDutyDto,
  ): Promise<DutyView> {
    return this.duties.update(id, data);
  }

  @ApiOperation({ summary: 'Soft-delete a duty' })
  @ApiNoContentResponse({ description: 'Duty marked inactive' })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId' })
  @ApiNotFoundResponse({ description: 'Duty not found or deleted' })
  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', { schema: dutyObjectIdSchema }) id: string): Promise<void> {
    await this.duties.softDelete(id);
  }
}
