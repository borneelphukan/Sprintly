import { Injectable } from '@nestjs/common';
import pool from '@/config/database';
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
      const userRes = await pool.query(
        'SELECT first_name FROM job_seeker WHERE email = $1',
        [email],
      );
      if (userRes.rows.length === 0) {
        return {
          status: 200,
          data: {
            message:
              'If a user with that email exists, a reset link has been sent.',
          },
        };
      }
      const { first_name } = userRes.rows[0];
      const resetToken = await this.createAndStoreResetToken(email);

      const resetLink = `${process.env.FRONTEND_URL}/reset_password?token=${resetToken}&email=${encodeURIComponent(email)}`;
      const emailHTML = this.generateEmailHTML('resetPasswordEmail', {
        resetLink,
        firstName: first_name,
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
      const userRes = await pool.query(
        'SELECT first_name, company_name FROM job_provider WHERE email = $1',
        [email],
      );
      if (userRes.rows.length === 0) {
        return {
          status: 200,
          data: {
            message:
              'If a user with that email exists, a reset link has been sent.',
          },
        };
      }
      const { first_name, company_name } = userRes.rows[0];
      const resetToken = await this.createAndStoreResetToken(email);

      const resetLink = `${process.env.FRONTEND_URL}/auth/reset_password_company?token=${resetToken}&email=${encodeURIComponent(email)}`;
      const emailHTML = this.generateEmailHTML('resetPasswordEmailProvider', {
        resetLink,
        firstName: first_name,
        companyName: company_name,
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
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await pool.query(
      `INSERT INTO password_resets (email, token, expires_at)
       VALUES ($1, $2, $3)
       ON CONFLICT (email)
       DO UPDATE SET token = $2, expires_at = $3`,
      [email, hashedToken, expiresAt],
    );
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
      const resetRecord = await pool.query(
        'SELECT * FROM password_resets WHERE email = $1',
        [email],
      );
      if (resetRecord.rows.length === 0) {
        return { status: 400, data: { error: 'Invalid or expired token' } };
      }
      const { token: storedToken, expires_at } = resetRecord.rows[0];
      if (new Date() > new Date(expires_at)) {
        return { status: 400, data: { error: 'Token expired' } };
      }
      if (!(await bcrypt.compare(token, storedToken))) {
        return { status: 400, data: { error: 'Invalid token' } };
      }

      const hashedNewPassword = await bcrypt.hash(newPassword, 10);
      const updateResult = await pool.query(
        `UPDATE ${tableName} SET password = $1 WHERE email = $2`,
        [hashedNewPassword, email],
      );

      if (updateResult.rowCount === 0) {
        return { status: 404, data: { error: 'User not found' } };
      }

      await pool.query('DELETE FROM password_resets WHERE email = $1', [email]);
      return { status: 200, data: { message: 'Password successfully reset' } };
    } catch (error) {
      console.error(`Error in reset password (${tableName}):`, error);
      return { status: 500, data: { error: 'Something went wrong' } };
    }
  }
}
