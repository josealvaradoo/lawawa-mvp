import { ApiProperty } from '@nestjs/swagger';
import { z } from 'zod';

export const routeObjectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'Must be a valid Mongo ObjectId');

export const routePointSchema = z.object({
  x: z.number(),
  y: z.number(),
});
export type RoutePointDto = z.infer<typeof routePointSchema>;

export const createRouteSchema = z.object({
  name: z.string().min(1),
  points: z.array(routePointSchema).min(1),
});
export type CreateRouteDto = z.infer<typeof createRouteSchema>;

export const updateRouteSchema = createRouteSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  { message: 'At least one field is required' },
);
export type UpdateRouteDto = z.infer<typeof updateRouteSchema>;

export interface RouteView {
  id: string;
  name: string;
  points: RoutePointDto[];
  isActive: boolean;
}

export class RoutePointResponseDto implements RoutePointDto {
  @ApiProperty() x!: number;
  @ApiProperty() y!: number;
}

export class RouteResponseDto implements RouteView {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ type: RoutePointResponseDto, isArray: true }) points!: RoutePointDto[];
  @ApiProperty() isActive!: boolean;
}
