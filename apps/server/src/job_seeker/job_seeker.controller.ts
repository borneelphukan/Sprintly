import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { JobSeekerService } from './job_seeker.service';
import { UpdateJobSeekerDto } from './job_seeker.dto';
import { AuthGuard } from '../auth/auth.guard';

@Controller('job-seeker')
@UseGuards(AuthGuard)
export class JobSeekerController {
  constructor(private readonly jobSeekerService: JobSeekerService) {}

  @Get()
  findAll() {
    return this.jobSeekerService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.jobSeekerService.findOne(+id);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() updateJobSeekerDto: UpdateJobSeekerDto,
  ) {
    return this.jobSeekerService.update(+id, updateJobSeekerDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.jobSeekerService.remove(+id);
  }
}
