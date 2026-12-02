import { Types, type FilterQuery, type Model } from 'mongoose';

export interface OverlapWindow {
  startAt: Date;
  endAt: Date;
}

export async function existsOverlapping<T>(
  model: Model<T>,
  field: keyof T & string,
  resourceId: string,
  window: OverlapWindow,
  excludeId?: string,
): Promise<boolean> {
  const query: Record<string, unknown> = {
    [field]: new Types.ObjectId(resourceId),
    isActive: true,
    startAt: { $lt: window.endAt },
    endAt: { $gt: window.startAt },
  };
  if (excludeId) {
    query._id = { $ne: new Types.ObjectId(excludeId) };
  }

  const found = await model.exists(query as FilterQuery<T>).exec();
  return found !== null;
}
