import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateCandidateDto } from '../candidate/candidate.dto';
import { AuthGuard } from './auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() createCandidateDto: CreateCandidateDto) {
    return this.authService.register(createCandidateDto);
  }

  @Post('login')
  login(@Body() loginDto: { email: string; password: string }) {
    return this.authService.login(loginDto.email, loginDto.password);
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
