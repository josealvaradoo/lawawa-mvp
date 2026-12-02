import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import {
  createRouteSchema,
  routeObjectIdSchema,
  updateRouteSchema,
  type CreateRouteDto,
  type RouteView,
  type UpdateRouteDto,
} from './dto/route.dto';
import { RoutesService } from './routes.service';

@Controller('routes')
export class RoutesController {
  constructor(private readonly routes: RoutesService) {}

  @Post()
  create(@Body({ schema: createRouteSchema }) data: CreateRouteDto): Promise<RouteView> {
    return this.routes.create(data);
  }

  @Get()
  findAll(): Promise<RouteView[]> {
    return this.routes.findAll();
  }

  @Get(':id')
  findOne(@Param('id', { schema: routeObjectIdSchema }) id: string): Promise<RouteView> {
    return this.routes.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', { schema: routeObjectIdSchema }) id: string,
    @Body({ schema: updateRouteSchema }) data: UpdateRouteDto,
  ): Promise<RouteView> {
    return this.routes.update(id, data);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', { schema: routeObjectIdSchema }) id: string): Promise<void> {
    await this.routes.softDelete(id);
  }
}
