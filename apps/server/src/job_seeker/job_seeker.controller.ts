import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { existsSync, mkdirSync } from 'fs';
import { extname } from 'path';
import { JobSeekerService } from './job_seeker.service';
import { UpdateJobSeekerDto } from './job_seeker.dto';
import { AuthGuard } from '../auth/auth.guard';

@Controller('job-seeker')
@UseGuards(AuthGuard)
export class JobSeekerController {
  constructor(private readonly jobSeekerService: JobSeekerService) {}

  @Get()
  findAll() {
    return this.jobSeekerService.findAll();
  }

  @Post('avatar')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (req, file, cb) => {
          const uploadPath = './uploads/avatars';
          if (!existsSync(uploadPath)) {
            mkdirSync(uploadPath, { recursive: true });
          }
          cb(null, uploadPath);
        },
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          cb(null, `avatar-${uniqueSuffix}${ext}`);
        },
      }),
      limits: {
        fileSize: 2.5 * 1024 * 1024, // 2.5 MB
      },
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(png|jpg|jpeg)$/)) {
          return cb(
            new BadRequestException('Only PNG, JPG, and JPEG image files are allowed!'),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  uploadAvatar(@UploadedFile() file: any) {
    if (!file) {
      throw new BadRequestException('File is required or exceeds 2.5MB size limit');
    }
    const avatarUrl = `/uploads/avatars/${file.filename}`;
    return { url: avatarUrl, filename: file.filename };
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.jobSeekerService.findOne(+id);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() updateJobSeekerDto: UpdateJobSeekerDto,
  ) {
    return this.jobSeekerService.update(+id, updateJobSeekerDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.jobSeekerService.remove(+id);
  }
}
