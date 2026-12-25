import { Controller, Get, Param, Query } from '@nestjs/common';
import { JobListingService } from './job-listing.service';
import { JobDetailsResolverService } from './job-details-resolver.service';
import { JobSearchQueryDto } from './job-listing.dto';

@Controller('public/jobs')
export class PublicJobListingController {
  constructor(
    private readonly jobListingService: JobListingService,
    private readonly jobDetailsResolver: JobDetailsResolverService,
  ) {}

  @Get()
  findAll(@Query() query: JobSearchQueryDto) {
    return this.jobListingService.findAll(query);
  }

  @Get(':id/details')
  async getDetails(@Param('id') id: string) {
    try {
      return await this.jobDetailsResolver.resolve(+id);
    } catch {
      return this.jobListingService.getDetails(+id);
    }
  }
}
