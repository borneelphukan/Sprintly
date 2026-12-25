import { Module } from '@nestjs/common';
import { JobListingController } from './job-listing.controller';
import { JobListingService } from './job-listing.service';
import { PublicJobsService } from './public-jobs.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [JobListingController],
  providers: [JobListingService, PublicJobsService],
  exports: [JobListingService],
})
export class JobListingModule {}
