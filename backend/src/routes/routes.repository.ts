import type { CreateRouteDto, RouteView, UpdateRouteDto } from './dto/route.dto';

export abstract class RoutesRepository {
  abstract create(data: CreateRouteDto): Promise<RouteView>;
  abstract findAll(): Promise<RouteView[]>;
  abstract findById(id: string): Promise<RouteView | null>;
  abstract update(id: string, data: UpdateRouteDto): Promise<RouteView | null>;
  abstract softDelete(id: string): Promise<boolean>;
}
