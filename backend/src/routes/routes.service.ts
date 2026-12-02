import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateRouteDto, RouteView, UpdateRouteDto } from './dto/route.dto';
import { RoutesRepository } from './routes.repository';

@Injectable()
export class RoutesService {
  constructor(private readonly repository: RoutesRepository) {}

  create(data: CreateRouteDto): Promise<RouteView> {
    return this.repository.create(data);
  }

  findAll(): Promise<RouteView[]> {
    return this.repository.findAll();
  }

  async findOne(id: string): Promise<RouteView> {
    const route = await this.repository.findById(id);
    if (!route) {
      throw new NotFoundException(`Route ${id} not found`);
    }
    return route;
  }

  async update(id: string, data: UpdateRouteDto): Promise<RouteView> {
    const route = await this.repository.update(id, data);
    if (!route) {
      throw new NotFoundException(`Route ${id} not found`);
    }
    return route;
  }

  async softDelete(id: string): Promise<void> {
    const deleted = await this.repository.softDelete(id);
    if (!deleted) {
      throw new NotFoundException(`Route ${id} not found`);
    }
  }
}
