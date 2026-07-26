import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import * as nodemailer from 'nodemailer';
import { ResetPasswordDto } from './password.dto';

const mjml2html = require('mjml');

@Injectable()
export class PasswordService {
  private transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  constructor(private readonly prisma: PrismaService) {}

  private generateEmailHTML(
    templateName: string,
    params: Record<string, string>,
  ): string {
    const templatePath = path.resolve(`src/templates/${templateName}.mjml`);
    let mjmlTemplate = fs.readFileSync(templatePath, 'utf8');

    for (const key in params) {
      mjmlTemplate = mjmlTemplate.replace(
        new RegExp(`{{${key}}}`, 'g'),
        params[key],
      );
    }

    const htmlOutput = mjml2html(mjmlTemplate);
    if (htmlOutput.errors.length > 0) {
      console.warn('MJML compilation errors:', htmlOutput.errors);
    }
    return htmlOutput.html;
  }

  async handleForgot(email: string) {
    if (!email) {
      return { status: 400, data: { error: 'Email is required' } };
    }
    try {
      const user = await this.prisma.jobSeeker.findUnique({
        where: { email },
        select: { first_name: true },
      });

      if (!user) {
        return {
          status: 200,
          data: {
            message:
              'If a user with that email exists, a reset link has been sent.',
          },
        };
      }

      const resetToken = await this.createAndStoreResetToken(email);

      const resetLink = `${process.env.FRONTEND_URL}/reset_password?token=${resetToken}&email=${encodeURIComponent(email)}`;
      const emailHTML = this.generateEmailHTML('resetPasswordEmail', {
        resetLink,
        firstName: user.first_name,
      });

      await this.transporter.sendMail({
        to: email,
        subject: 'Reset Guwahati-Jobs Candidate Password',
        html: emailHTML,
      });
      return {
        status: 200,
        data: { message: 'Password reset link sent to email.' },
      };
    } catch (error) {
      console.error('Error in forgot password (job_seeker):', error);
      return { status: 500, data: { error: 'Something went wrong' } };
    }
  }

  async handleReset(body: ResetPasswordDto) {
    return this.resetPasswordForTable('job_seeker', body);
  }

  async handleForgotProvider(email: string) {
    if (!email) {
      return { status: 400, data: { error: 'Email is required' } };
    }
    try {
      const user = await this.prisma.jobProvider.findUnique({
        where: { email },
        select: { first_name: true, company_name: true },
      });

      if (!user) {
        return {
          status: 200,
          data: {
            message:
              'If a user with that email exists, a reset link has been sent.',
          },
        };
      }

      const resetToken = await this.createAndStoreResetToken(email);

      const resetLink = `${process.env.FRONTEND_URL}/auth/reset_password_company?token=${resetToken}&email=${encodeURIComponent(email)}`;
      const emailHTML = this.generateEmailHTML('resetPasswordEmailProvider', {
        resetLink,
        firstName: user.first_name,
        companyName: user.company_name,
      });

      await this.transporter.sendMail({
        to: email,
        subject: 'Reset Guwahati-Jobs Employer Password',
        html: emailHTML,
      });
      return {
        status: 200,
        data: { message: 'Password reset link sent to email.' },
      };
    } catch (error) {
      console.error('Error in forgot password (job_provider):', error);
      return { status: 500, data: { error: 'Something went wrong' } };
    }
  }

  async handleResetProvider(body: ResetPasswordDto) {
    return this.resetPasswordForTable('job_provider', body);
  }

  private async createAndStoreResetToken(email: string): Promise<string> {
    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = await bcrypt.hash(resetToken, 10);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await this.prisma.passwordReset.upsert({
      where: { email },
      update: { token: hashedToken, expires_at: expiresAt },
      create: { email, token: hashedToken, expires_at: expiresAt },
    });

    return resetToken;
  }

  private async resetPasswordForTable(
    tableName: 'job_seeker' | 'job_provider',
    body: ResetPasswordDto,
  ) {
    const { email, token, newPassword } = body;
    if (!email || !token || !newPassword) {
      return { status: 400, data: { error: 'Invalid request' } };
    }
    try {
      const resetRecord = await this.prisma.passwordReset.findUnique({
        where: { email },
      });

      if (!resetRecord) {
        return { status: 400, data: { error: 'Invalid or expired token' } };
      }

      if (new Date() > new Date(resetRecord.expires_at)) {
        return { status: 400, data: { error: 'Token expired' } };
      }

      if (!(await bcrypt.compare(token, resetRecord.token))) {
        return { status: 400, data: { error: 'Invalid token' } };
      }

      const hashedNewPassword = await bcrypt.hash(newPassword, 10);

      let updateCount: number;

      if (tableName === 'job_seeker') {
        const result = await this.prisma.jobSeeker.updateMany({
          where: { email },
          data: { password: hashedNewPassword },
        });
        updateCount = result.count;
      } else {
        const result = await this.prisma.jobProvider.updateMany({
          where: { email },
          data: { password: hashedNewPassword },
        });
        updateCount = result.count;
      }

      if (updateCount === 0) {
        return { status: 404, data: { error: 'User not found' } };
      }

      await this.prisma.passwordReset.delete({ where: { email } });
      return { status: 200, data: { message: 'Password successfully reset' } };
    } catch (error) {
      console.error(`Error in reset password (${tableName}):`, error);
      return { status: 500, data: { error: 'Something went wrong' } };
    }
  }
}
