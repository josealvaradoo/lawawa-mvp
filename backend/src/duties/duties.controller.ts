import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import {
  createDutySchema,
  dutyObjectIdSchema,
  updateDutySchema,
  type CreateDutyDto,
  type DutyView,
  type UpdateDutyDto,
} from './dto/duty.dto';
import { DutiesService } from './duties.service';

@Controller('duties')
export class DutiesController {
  constructor(private readonly duties: DutiesService) {}

  @Post()
  create(@Body({ schema: createDutySchema }) data: CreateDutyDto): Promise<DutyView> {
    return this.duties.create(data);
  }

  @Get()
  findAll(): Promise<DutyView[]> {
    return this.duties.findAll();
  }

  @Get(':id')
  findOne(@Param('id', { schema: dutyObjectIdSchema }) id: string): Promise<DutyView> {
    return this.duties.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', { schema: dutyObjectIdSchema }) id: string,
    @Body({ schema: updateDutySchema }) data: UpdateDutyDto,
  ): Promise<DutyView> {
    return this.duties.update(id, data);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', { schema: dutyObjectIdSchema }) id: string): Promise<void> {
    await this.duties.softDelete(id);
  }
}
