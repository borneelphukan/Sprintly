import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { ApplicationService } from './application.service';
import { CreateApplicationDto, UpdateApplicationDto } from './application.dto';

@Controller('applications')
@UseGuards(AuthGuard)
export class ApplicationController {
  constructor(private readonly applicationService: ApplicationService) {}

  @Post()
  create(@Req() req: any, @Body() dto: CreateApplicationDto) {
    return this.applicationService.create(req.user.userId, dto);
  }

  @Get()
  findAll(@Req() req: any) {
    return this.applicationService.findAllForCandidate(req.user.userId);
  }

  @Get(':id')
  findOne(@Req() req: any, @Param('id') id: string) {
    return this.applicationService.findOne(req.user.userId, +id);
  }

  @Patch(':id')
  update(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: UpdateApplicationDto,
  ) {
    return this.applicationService.update(req.user.userId, +id, dto);
  }

  @Post(':id/redirected')
  markRedirected(@Req() req: any, @Param('id') id: string) {
    return this.applicationService.markRedirected(req.user.userId, +id);
  }
}
