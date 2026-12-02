import { ApiProperty } from '@nestjs/swagger';
import { z } from 'zod';

export const dutyObjectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'Must be a valid Mongo ObjectId');

const dutyFields = z.object({
  routeId: dutyObjectIdSchema,
  vehicleId: dutyObjectIdSchema,
  driverId: dutyObjectIdSchema,
  startAt: z.coerce.date(),
  endAt: z.coerce.date(),
});

export const createDutySchema = dutyFields.refine((value) => value.endAt > value.startAt, {
  message: 'endAt must be after startAt',
  path: ['endAt'],
});
export type CreateDutyDto = z.infer<typeof createDutySchema>;

export const updateDutySchema = dutyFields
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field is required',
  })
  .refine((value) => !value.startAt || !value.endAt || value.endAt > value.startAt, {
    message: 'endAt must be after startAt',
    path: ['endAt'],
  });
export type UpdateDutyDto = z.infer<typeof updateDutySchema>;

export interface DutyView {
  id: string;
  routeId: string;
  vehicleId: string;
  driverId: string;
  routeName: string;
  vehicleName: string;
  driverName: string;
  startAt: Date;
  endAt: Date;
  isActive: boolean;
}

export class DutyResponseDto implements DutyView {
  @ApiProperty() id!: string;
  @ApiProperty() routeId!: string;
  @ApiProperty() vehicleId!: string;
  @ApiProperty() driverId!: string;
  @ApiProperty() routeName!: string;
  @ApiProperty() vehicleName!: string;
  @ApiProperty() driverName!: string;
  @ApiProperty({ type: Date }) startAt!: Date;
  @ApiProperty({ type: Date }) endAt!: Date;
  @ApiProperty() isActive!: boolean;
}
