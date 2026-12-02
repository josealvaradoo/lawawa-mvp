import { Module } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { Schema, type Connection } from 'mongoose';
import { MongoResourceLocks } from './mongo-resource-locks';
import { RESOURCE_LOCK_MODEL } from './resource-lock.model';
import { ResourceLocks } from './resource-locks';

@Module({
  providers: [
    {
      provide: RESOURCE_LOCK_MODEL,
      inject: [getConnectionToken()],
      useFactory: (connection: Connection) =>
        connection.model('ResourceLock', new Schema({ _id: String, token: String, lockedUntil: Date })),
    },
    { provide: ResourceLocks, useClass: MongoResourceLocks },
  ],
  exports: [ResourceLocks],
})
export class ResourceLockModule {}
