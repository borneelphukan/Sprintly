import { Body, Controller, Get, Put, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { JobPreferenceService } from './job-preference.service';
import { UpsertJobPreferenceDto } from './job-preference.dto';

@Controller('preferences')
@UseGuards(AuthGuard)
export class JobPreferenceController {
  constructor(private readonly preferenceService: JobPreferenceService) {}

  @Get('me')
  getMine(@Req() req: any) {
    return this.preferenceService.getForCandidate(req.user.userId);
  }

  @Put('me')
  upsertMine(@Req() req: any, @Body() dto: UpsertJobPreferenceDto) {
    return this.preferenceService.upsertForCandidate(req.user.userId, dto);
  }
}
