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
  createRouteSchema,
  routeObjectIdSchema,
  updateRouteSchema,
  RouteResponseDto,
  type CreateRouteDto,
  type RouteView,
  type UpdateRouteDto,
} from './dto/route.dto';
import { RoutesService } from './routes.service';

@ApiTags('routes')
@Controller('routes')
export class RoutesController {
  constructor(private readonly routes: RoutesService) {}

  @ApiOperation({ summary: 'Create a route with ordered points' })
  @ApiCreatedResponse({ type: RouteResponseDto, description: 'Route created' })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  @Post()
  create(@Body({ schema: createRouteSchema }) data: CreateRouteDto): Promise<RouteView> {
    return this.routes.create(data);
  }

  @ApiOperation({ summary: 'List active routes' })
  @ApiOkResponse({ type: [RouteResponseDto], description: 'Active routes' })
  @Get()
  findAll(): Promise<RouteView[]> {
    return this.routes.findAll();
  }

  @ApiOperation({ summary: 'Get one active route' })
  @ApiOkResponse({ type: RouteResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId' })
  @ApiNotFoundResponse({ description: 'Route not found or deleted' })
  @Get(':id')
  findOne(@Param('id', { schema: routeObjectIdSchema }) id: string): Promise<RouteView> {
    return this.routes.findOne(id);
  }

  @ApiOperation({ summary: 'Edit an active route' })
  @ApiOkResponse({ type: RouteResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId or request body' })
  @ApiNotFoundResponse({ description: 'Route not found or deleted' })
  @Patch(':id')
  update(
    @Param('id', { schema: routeObjectIdSchema }) id: string,
    @Body({ schema: updateRouteSchema }) data: UpdateRouteDto,
  ): Promise<RouteView> {
    return this.routes.update(id, data);
  }

  @ApiOperation({ summary: 'Soft-delete a route' })
  @ApiNoContentResponse({ description: 'Route marked inactive' })
  @ApiBadRequestResponse({ description: 'Invalid ObjectId' })
  @ApiNotFoundResponse({ description: 'Route not found or deleted' })
  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', { schema: routeObjectIdSchema }) id: string): Promise<void> {
    await this.routes.softDelete(id);
  }
}
