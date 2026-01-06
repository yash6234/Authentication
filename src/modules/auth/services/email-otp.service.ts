import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MailerService } from '@nestjs-modules/mailer';
import { EmailOtp } from '../entities/email-otp.entity';
import { authenticator } from 'otplib';
import { createHmac } from 'crypto';
import { existsSync } from 'fs';
import * as path from 'path';

@Injectable()
export class EmailOtpService {
  private readonly logger = new Logger(EmailOtpService.name);

  constructor(
    @InjectRepository(EmailOtp) private readonly otpRepo: Repository<EmailOtp>,
    private readonly mailer: MailerService,
  ) {
    // Configure OTP settings (6 digits, 10-minute step window)
    authenticator.options = {
      step: parseInt(process.env.OTP_STEP_SEC || '600', 10),
      window: 0,
      digits: 6,
    } as any;
  }

  /**
   * Derive a deterministic secret from a master secret and the recipient email.
   * This enables stateless TOTP verification without storing the secret.
   */
  deriveSecret(email: string, purpose: string = 'verify'): string {
    const master =
      process.env.OTP_MASTER_SECRET ||
      process.env.JWT_SECRET ||
      'gct-dev-secret';
    const hash = createHmac('sha256', master)
      .update(`${email.toLowerCase()}::${purpose}`)
      .digest('hex');
    return hash;
  }

  generateCode(email: string, purpose: string = 'verify'): string {
    const secret = this.deriveSecret(email, purpose);
    return authenticator.generate(secret);
  }

  private prettyExpires(expiresAt: Date) {
    try {
      return expiresAt.toLocaleString();
    } catch {
      return expiresAt.toISOString();
    }
  }

  /**
   * Build a branded HTML email for the OTP using inlined styles
   * and table layout for client compatibility. If MAIL_LOGO_URL
   * is set, it will render the logo; otherwise a gradient square
   * is used as a fallback logo.
   */
  private renderHtml(opts: {
    brand?: string;
    logoUrl?: string;
    logoCid?: string;
    code: string;
    purpose: string;
    email: string;
    expiresAt: Date;
  }) {
    const brand = (opts.brand || process.env.BRAND_NAME || 'GCT').toString();
    const logoUrl = (opts.logoUrl || process.env.MAIL_LOGO_URL || '')
      .toString()
      .trim();
    const brandColor = (process.env.BRAND_COLOR || '#2e7edb').toString();
    const expiresPretty = this.prettyExpires(opts.expiresAt);

    const logoBlock = opts.logoCid
      ? `<img src="cid:${opts.logoCid}" alt="${brand}" width="28" height="28" style="display:block;border-radius:6px" />`
      : logoUrl
        ? `<img src="${logoUrl}" alt="${brand}" width="28" height="28" style="display:block;border-radius:6px" />`
        : `<div style="width:28px;height:28px;border-radius:6px;background:linear-gradient(45deg,#31c4ff,#4f8cff);display:block"></div>`;

    return `<!doctype html>
<html>
  <head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${brand} verification code</title>
  </head>
  <body style="margin:0;padding:0;background:#0f1218;color:#e5e7eb;font-family:system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif">
    <span style="display:none!important;opacity:0;visibility:hidden;max-height:0;max-width:0;overflow:hidden">Your ${brand} code is ${opts.code}. Do not share.</span>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#0f1218;padding:24px 0">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:600px;max-width:92%;background:#141923;border:1px solid #21283a;border-radius:12px">
            <tr>
              <td style="padding:18px 20px;border-bottom:1px solid #1e2430">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                  <tr>
                    <td width="32" valign="middle">${logoBlock}</td>
                    <td valign="middle" style="padding-left:10px;color:#cbd5e1;font-weight:600">${brand}</td>
                    <td align="right" valign="middle" style="color:#93a0b8;font-size:12px">${opts.email}</td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:22px 20px 8px 20px;color:#e5e7eb;font-size:18px;font-weight:700">Your verification code</td>
            </tr>
            <tr>
              <td style="padding:0 20px 16px 20px;color:#b9c2d3;font-size:14px">Use this code to ${opts.purpose || 'verify'} your email. Do not share this code with anyone.</td>
            </tr>
            <tr>
              <td style="padding:10px 20px 20px 20px">
                <div style="display:inline-block;background:${brandColor};color:#ffffff;border-radius:10px;padding:12px 18px;font-size:22px;font-weight:800;letter-spacing:3px">${opts.code}</div>
              </td>
            </tr>
            <tr>
              <td style="padding:0 20px 24px 20px;color:#93a0b8;font-size:12px">This code expires at <strong style="color:#cbd5e1">${expiresPretty}</strong>.</td>
            </tr>
            <tr>
              <td style="padding:14px 20px 22px 20px;border-top:1px solid #1e2430;color:#7f8aa3;font-size:12px">If you didn’t request this, you can safely ignore this email.</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
  }

  async createAndSend(
    email: string,
    purpose: string = 'verify',
  ): Promise<EmailOtp> {
    const code = this.generateCode(email, purpose);
    const ttlMs = parseInt(
      process.env.OTP_TTL_MS || String(10 * 60 * 1000),
      10,
    ); // default 10 minutes
    const expiresAt = new Date(Date.now() + ttlMs);

    const rec = this.otpRepo.create({ email, code, purpose, expiresAt });
    const saved = await this.otpRepo.save(rec);

    // Developer aid: print OTP to console outside production (or when explicitly enabled)
    try {
      const env = String(process.env.NODE_ENV || '').toLowerCase();
      const forceLog =
        String(process.env.OTP_LOG_TO_CONSOLE || '').toLowerCase() === 'true';
      if (forceLog || env !== 'production') {
        this.logger.log(
          `[DEV OTP] ${code} for ${email} (purpose: ${purpose}, expires: ${expiresAt.toISOString()})`,
        );
      }
    } catch {}

    try {
      const brand = process.env.BRAND_NAME || 'GCT';
      // Resolve logo file from env or common defaults in this repo
      const envLogo = (process.env.MAIL_LOGO_FILE || '').trim();
      const candidates = [
        envLogo,
        path.join(process.cwd(), 'assets', 'gct-logo.png'),
        path.join(process.cwd(), 'assets', 'logo.png'),
        path.join(__dirname, '../../../../assets/gct-logo.png'),
        path.join(__dirname, '../../../../assets/logo.png'),
      ].filter(Boolean);
      const found = candidates.find((p) => p && existsSync(p));
      const useCid = !!found;
      const logoFile = found || '';
      const logoCid = useCid ? 'brand-logo' : undefined;
      const info: any = await this.mailer.sendMail({
        to: email,
        subject: `${brand} verification code`,
        text: `${code} is your ${purpose} code. It expires at ${this.prettyExpires(expiresAt)}.`,
        html: this.renderHtml({
          brand,
          logoUrl: process.env.MAIL_LOGO_URL,
          logoCid,
          code,
          purpose,
          email,
          expiresAt,
        }),
        ...(useCid
          ? {
              attachments: [
                {
                  filename: 'logo.png',
                  path: logoFile,
                  cid: logoCid,
                },
              ],
            }
          : {}),
      });
      if ((process.env.MAIL_DEBUG || '').toLowerCase() === 'true') {
        const accepted = Array.isArray(info?.accepted)
          ? info.accepted.join(',')
          : '';
        const rejected = Array.isArray(info?.rejected)
          ? info.rejected.join(',')
          : '';
        this.logger.log(
          `Mail sent. id=${info?.messageId || ''} accepted=[${accepted}] rejected=[${rejected}] response=${info?.response || ''}`,
        );
      }
    } catch (err: any) {
      const details = [
        err?.code && `code=${err.code}`,
        typeof err?.responseCode !== 'undefined' && `smtp=${err.responseCode}`,
        err?.command && `cmd=${err.command}`,
        err?.response && `resp=${String(err.response).slice(0, 200)}`,
        err?.message && `msg=${err.message}`,
      ]
        .filter(Boolean)
        .join(' ');
      this.logger.warn(
        `Mailer not configured or failed to send OTP to ${email}: ${details || String(err)}`,
      );
    }

    return saved;
  }
}
