import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { PasswordModule } from './password/password.module';
import { JobSeekerModule } from './job_seeker/job_seeker.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    JobSeekerModule,
    PasswordModule,
  ],
})
export class AppModule {}
