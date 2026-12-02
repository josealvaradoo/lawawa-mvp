import { ApiProperty } from '@nestjs/swagger';
import { z } from 'zod';

export const vehicleObjectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'Must be a valid Mongo ObjectId');

export const createVehicleSchema = z.object({
  name: z.string().min(1),
  brand: z.string().min(1),
  model: z.string().min(1),
  plate: z.string().min(1),
  maxPassengers: z.number().int().positive(),
  color: z.string().min(1),
});
export type CreateVehicleDto = z.infer<typeof createVehicleSchema>;

export const updateVehicleSchema = createVehicleSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  { message: 'At least one field is required' },
);
export type UpdateVehicleDto = z.infer<typeof updateVehicleSchema>;

export interface VehicleView {
  id: string;
  name: string;
  brand: string;
  model: string;
  plate: string;
  maxPassengers: number;
  color: string;
  isActive: boolean;
}

export class VehicleResponseDto implements VehicleView {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty() brand!: string;
  @ApiProperty() model!: string;
  @ApiProperty() plate!: string;
  @ApiProperty() maxPassengers!: number;
  @ApiProperty() color!: string;
  @ApiProperty() isActive!: boolean;
}
