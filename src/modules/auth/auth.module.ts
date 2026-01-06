import { Logger, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MailerModule } from '@nestjs-modules/mailer';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { Authentication } from './entities/authentication.entity';
import { EmailOtp } from './entities/email-otp.entity';
import { AuthService } from './services/auth.service';
import { AuthController } from './controllers/auth.controller';
import { SetupController } from './controllers/setup.controller';
import { FilesController } from './controllers/files.controller';
import { User } from '../users/entities/user.entity';
import { Role } from '../roles/entities/role.entity';
import { UserRole } from '../roles/entities/user-role.entity';
import { SuperadminSeeder } from './services/superadmin.seeder';
import { EmailOtpService } from './services/email-otp.service';
import { ValidationService } from '../../common/services/validation.service';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([Authentication, EmailOtp, User, Role, UserRole]),
    MailerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const logger = new Logger('Mailer');
        const url = config.get<string>('SMTP_URL');
        const host = config.get<string>('SMTP_HOST');
        const port = parseInt(config.get<string>('SMTP_PORT', '587'), 10);
        const user = config.get<string>('SMTP_USER');
        const pass = config.get<string>('SMTP_PASS');
        const sendgridKey = config.get<string>('SENDGRID_API_KEY');
        const secure = port === 465; // implicit TLS if 465
        const transport = url
          ? (logger.log(`Using SMTP URL transport: ${url}`), url)
          : host
            ? (logger.log(
                `Using SMTP host transport: ${host}:${port}${secure ? ' (TLS)' : ''}`,
              ),
              {
                host,
                port,
                secure,
                auth: user && pass ? { user, pass } : undefined,
              })
            : sendgridKey
              ? (logger.log(
                  'Using SendGrid SMTP transport (smtp.sendgrid.net:587)',
                ),
                {
                  host: 'smtp.sendgrid.net',
                  port: 587,
                  secure: false,
                  auth: { user: 'apikey', pass: sendgridKey },
                })
              : (logger.log(
                  'Using DEV JSON mail transport (no real delivery).',
                ),
                {
                  // Custom dev transport: serializes mail to JSON and always verifies OK
                  name: 'gct-json-dev',
                  version: '1.0.0',
                  send: (mail: any, done: any) => {
                    try {
                      // Use nodemailer's built-in JSON transport under the hood
                      // eslint-disable-next-line @typescript-eslint/no-var-requires
                      const JSONTransport = require('nodemailer/lib/json-transport');
                      const tx = new JSONTransport({});
                      return tx.send(mail, done);
                    } catch (err) {
                      return done(err);
                    }
                  },
                  verify: () => Promise.resolve(true),
                } as any);
        return {
          transport,
          defaults: {
            from: config.get<string>(
              'MAIL_FROM',
              'GCT Auth <no-reply@gct.local>',
            ),
          },
        } as any;
      },
    }),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'dev-secret',
    }),
  ],
  providers: [
    AuthService,
    SuperadminSeeder,
    EmailOtpService,
    ValidationService,
  ],
  controllers: [AuthController, SetupController, FilesController],
  exports: [AuthService],
})
export class AuthModule {}
