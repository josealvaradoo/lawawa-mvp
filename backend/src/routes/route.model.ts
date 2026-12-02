import { getModelToken } from '@nestjs/mongoose';
import { Route } from './route.schema';

export const ROUTE_MODEL = getModelToken(Route.name);
