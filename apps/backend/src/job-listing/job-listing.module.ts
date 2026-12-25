import { Module } from '@nestjs/common';
import { JobListingController } from './job-listing.controller';
import { PublicJobListingController } from './public-job-listing.controller';
import { JobListingService } from './job-listing.service';
import { PublicJobsService } from './public-jobs.service';
import { JobDetailsResolverService } from './job-details-resolver.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [JobListingController, PublicJobListingController],
  providers: [JobListingService, PublicJobsService, JobDetailsResolverService],
  exports: [JobListingService],
})
export class JobListingModule {}
