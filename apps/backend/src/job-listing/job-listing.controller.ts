import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { JobListingService } from './job-listing.service';
import { PublicJobsService } from './public-jobs.service';
import {
  CreateJobListingDto,
  JobSearchQueryDto,
  PublicJobSearchDto,
  UpdateJobListingDto,
} from './job-listing.dto';

@Controller('jobs')
@UseGuards(AuthGuard)
export class JobListingController {
  constructor(
    private readonly jobListingService: JobListingService,
    private readonly publicJobs: PublicJobsService,
  ) {}

  @Post()
  create(@Body() dto: CreateJobListingDto) {
    return this.jobListingService.create(dto);
  }

  @Get()
  findAll(@Query() query: JobSearchQueryDto) {
    return this.jobListingService.findAll(query);
  }

  @Post('fetch')
  async fetchJobs(@Req() req: any, @Body() dto: PublicJobSearchDto) {
    if (!dto.country) {
      const candidate = await this.jobListingService.getCandidateCountry(
        req.user.userId,
      );
      dto.country = candidate?.country || undefined;
    }

    const { jobs, sources } = await this.publicJobs.fetchAll(dto);
    const saved: Awaited<ReturnType<JobListingService['create']>>[] = [];
    for (const job of jobs) {
      saved.push(await this.jobListingService.create(job));
    }

    return {
      sources,
      country: dto.country || null,
      count: saved.length,
      jobs: saved,
    };
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.jobListingService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateJobListingDto) {
    return this.jobListingService.update(+id, dto);
  }
}
