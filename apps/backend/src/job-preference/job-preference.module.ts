import { Module } from '@nestjs/common';
import { JobPreferenceController } from './job-preference.controller';
import { JobPreferenceService } from './job-preference.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [JobPreferenceController],
  providers: [JobPreferenceService],
  exports: [JobPreferenceService],
})
export class JobPreferenceModule {}
