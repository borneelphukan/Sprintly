import { Module, forwardRef } from '@nestjs/common';
import { JobProviderService } from './job_provider.service';
import { JobProviderController } from './job_provider.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [forwardRef(() => AuthModule)],
  controllers: [JobProviderController],
  providers: [JobProviderService],
  exports: [JobProviderService],
})
export class JobProviderModule {}
