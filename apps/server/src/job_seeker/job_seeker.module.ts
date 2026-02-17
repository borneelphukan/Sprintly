import { Module, forwardRef } from '@nestjs/common';
import { JobSeekerService } from './job_seeker.service';
import { JobSeekerController } from './job_seeker.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [forwardRef(() => AuthModule)],
  controllers: [JobSeekerController],
  providers: [JobSeekerService],
  exports: [JobSeekerService],
})
export class JobSeekerModule {}
