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
import { JobProviderService } from './job_provider.service';
import { CreateJobProviderDto, UpdateJobProviderDto } from './job_provider.dto';
import { AuthGuard } from '../auth/auth.guard';

@Controller('job-provider')
@UseGuards(AuthGuard)
export class JobProviderController {
  constructor(private readonly jobProviderService: JobProviderService) {}

  // Note: This endpoint is protected. For public registration,
  // you would create a separate endpoint in your AuthController.
  @Post()
  create(@Body() createJobProviderDto: CreateJobProviderDto) {
    return this.jobProviderService.create(createJobProviderDto);
  }

  @Get()
  findAll() {
    return this.jobProviderService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.jobProviderService.findOne(+id);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() updateJobProviderDto: UpdateJobProviderDto,
  ) {
    return this.jobProviderService.update(+id, updateJobProviderDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.jobProviderService.remove(+id);
  }
}
