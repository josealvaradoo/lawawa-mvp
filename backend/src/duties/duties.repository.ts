import type { CreateDutyDto, DutyView, UpdateDutyDto } from './dto/duty.dto';

export type DutyOverlapResource = 'vehicle' | 'driver';

export class DutyOverlapError extends Error {
  constructor(public readonly resource: DutyOverlapResource) {
    super(`${resource} already has an overlapping duty`);
    this.name = 'DutyOverlapError';
  }
}

export abstract class DutiesRepository {
  abstract create(data: CreateDutyDto): Promise<DutyView>;
  abstract findAll(): Promise<DutyView[]>;
  abstract findById(id: string): Promise<DutyView | null>;
  abstract update(id: string, data: UpdateDutyDto): Promise<DutyView | null>;
  abstract softDelete(id: string): Promise<boolean>;
}
