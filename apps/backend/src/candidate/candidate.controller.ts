import {
  Controller,
  Get,
  Body,
  Param,
  Put,
  Patch,
  Delete,
  UseGuards,
  Req,
  ForbiddenException,
} from '@nestjs/common';
import { CandidateService } from './candidate.service';
import { UpdateCandidateDto } from './candidate.dto';
import { AuthGuard } from '../auth/auth.guard';

@Controller('candidates')
@UseGuards(AuthGuard)
export class CandidateController {
  constructor(private readonly candidateService: CandidateService) {}

  @Get('me')
  getMe(@Req() req: any) {
    return this.candidateService.getMe(req.user.userId);
  }

  @Patch('me')
  updateMe(@Req() req: any, @Body() updateCandidateDto: UpdateCandidateDto) {
    return this.candidateService.update(req.user.userId, updateCandidateDto);
  }

  @Get(':id')
  findOne(@Req() req: any, @Param('id') id: string) {
    this.assertSelf(req, +id);
    return this.candidateService.findOne(+id);
  }

  @Put(':id')
  update(
    @Req() req: any,
    @Param('id') id: string,
    @Body() updateCandidateDto: UpdateCandidateDto,
  ) {
    this.assertSelf(req, +id);
    return this.candidateService.update(+id, updateCandidateDto);
  }

  @Delete(':id')
  remove(@Req() req: any, @Param('id') id: string) {
    this.assertSelf(req, +id);
    return this.candidateService.remove(+id);
  }

  private assertSelf(req: any, id: number) {
    if (req.user?.userId !== id) {
      throw new ForbiddenException('You can only access your own profile');
    }
  }
}
