import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { PasswordModule } from './password/password.module';
import { CandidateModule } from './candidate/candidate.module';
import { DocumentModule } from './document/document.module';
import { JobPreferenceModule } from './job-preference/job-preference.module';
import { JobListingModule } from './job-listing/job-listing.module';
import { ApplicationModule } from './application/application.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    CandidateModule,
    PasswordModule,
    DocumentModule,
    JobPreferenceModule,
    JobListingModule,
    ApplicationModule,
  ],
})
export class AppModule {}
