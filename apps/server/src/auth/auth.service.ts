import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import { CreateJobSeekerDto } from '../job_seeker/job_seeker.dto';
import { JobSeekerService } from '../job_seeker/job_seeker.service';
import { CreateJobProviderDto } from '../job_provider/job_provider.dto';
import { JobProviderService } from '../job_provider/job_provider.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jobSeekerService: JobSeekerService,
    private readonly jobProviderService: JobProviderService,
  ) {}

  async registerJobSeeker(createJobSeekerDto: CreateJobSeekerDto) {
    try {
      return await this.jobSeekerService.create(createJobSeekerDto);
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      console.error('Registration error:', error);
      throw new InternalServerErrorException('Registration failed');
    }
  }

  async registerJobProvider(createJobProviderDto: CreateJobProviderDto) {
    try {
      return await this.jobProviderService.create(createJobProviderDto);
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      console.error('Registration error:', error);
      throw new InternalServerErrorException('Registration failed');
    }
  }

  async loginJobSeeker(email: string, password: string) {
    const user = await this.prisma.jobSeeker.findUnique({
      where: { email },
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = {
      userId: user.id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      role: 'job_seeker',
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET || 'secret', {
      expiresIn: '3d',
    });

    const { password: _, ...userWithoutPassword } = user;
    return { token, user: userWithoutPassword };
  }

  async loginJobProvider(email: string, password: string) {
    const user = await this.prisma.jobProvider.findUnique({
      where: { email },
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = {
      userId: user.id,
      email: user.email,
      company_name: user.company_name,
      role: 'job_provider',
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET || 'secret', {
      expiresIn: '3d',
    });

    const { password: _, ...userWithoutPassword } = user;
    return { token, user: userWithoutPassword };
  }
}
