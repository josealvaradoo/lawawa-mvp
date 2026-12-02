import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { z } from 'zod';

export const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'Must be a valid Mongo ObjectId');

export const createDriverSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  birthdate: z.coerce.date(),
  dni: z.string().min(1),
  email: z.string().email(),
  phoneNumber: z.string().min(1),
  avatar: z.string().url().optional(),
});
export type CreateDriverDto = z.infer<typeof createDriverSchema>;

export const updateDriverSchema = createDriverSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  { message: 'At least one field is required' },
);
export type UpdateDriverDto = z.infer<typeof updateDriverSchema>;

export interface DriverView {
  id: string;
  firstName: string;
  lastName: string;
  birthdate: Date;
  dni: string;
  email: string;
  phoneNumber: string;
  avatar?: string | undefined;
  isActive: boolean;
}

export class DriverResponseDto implements DriverView {
  @ApiProperty() id!: string;
  @ApiProperty() firstName!: string;
  @ApiProperty() lastName!: string;
  @ApiProperty({ type: Date }) birthdate!: Date;
  @ApiProperty() dni!: string;
  @ApiProperty() email!: string;
  @ApiProperty() phoneNumber!: string;
  @ApiPropertyOptional() avatar?: string;
  @ApiProperty() isActive!: boolean;
}
