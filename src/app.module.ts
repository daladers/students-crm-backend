import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module.js';
import { GroupsModule } from './groups/groups.module.js';
import { StudentsModule } from './students/students.module.js';
import { ExternalModule } from './external/external.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    GroupsModule,
    StudentsModule,
    ExternalModule,
  ],
})
export class AppModule {}
