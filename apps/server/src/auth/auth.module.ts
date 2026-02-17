import { Module, forwardRef } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JobSeekerModule } from '../job_seeker/job_seeker.module';
import { JobProviderModule } from '../job_provider/job_provider.module';
import { AuthGuard } from './auth.guard';

@Module({
  imports: [
    forwardRef(() => JobSeekerModule),
    forwardRef(() => JobProviderModule),
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '3d' },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, AuthGuard],
  exports: [AuthGuard, JwtModule],
})
export class AuthModule {}
