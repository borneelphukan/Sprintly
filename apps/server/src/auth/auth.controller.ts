import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateJobSeekerDto } from 'src/job_seeker/job_seeker.dto';
import { CreateJobProviderDto } from 'src/job_provider/job_provider.dto';
import { AuthGuard } from './auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register/job-seeker')
  registerJobSeeker(@Body() createJobSeekerDto: CreateJobSeekerDto) {
    return this.authService.registerJobSeeker(createJobSeekerDto);
  }

  @Post('register/job-provider')
  registerJobProvider(@Body() createJobProviderDto: CreateJobProviderDto) {
    return this.authService.registerJobProvider(createJobProviderDto);
  }

  @Post('login/job-seeker')
  loginJobSeeker(@Body() loginDto: { email: string; password: string }) {
    return this.authService.loginJobSeeker(loginDto.email, loginDto.password);
  }

  @Post('login/job-provider')
  loginJobProvider(@Body() loginDto: { email: string; password: string }) {
    return this.authService.loginJobProvider(loginDto.email, loginDto.password);
  }

  @Get('verify')
  @UseGuards(AuthGuard)
  verifyToken(@Request() req) {
    // The user payload is attached to the request by the AuthGuard
    return {
      valid: true,
      user: req.user,
    };
  }
}
