import { ConsoleLogger, LoggerService } from '@nestjs/common';

export class FilteredLogger implements LoggerService {
  private readonly base = new ConsoleLogger({ forceConsole: true });

  log(message: any, context?: string) {
    this.base.log(message, context);
  }

  error(message: any, trace?: string, context?: string) {
    const msg =
      typeof message === 'string'
        ? message
        : (message?.message ?? String(message));
    if (context === 'MailerService' && /Transporter.*is ready/i.test(msg)) {
      // Demote incorrect error-level log from @nestjs-modules/mailer
      this.base.log(msg, context);
      return;
    }
    this.base.error(message, trace, context);
  }

  warn(message: any, context?: string) {
    this.base.warn(message, context);
  }

  debug(message: any, context?: string) {
    this.base.debug?.(message, context);
  }

  verbose(message: any, context?: string) {
    (this.base as any).verbose?.(message, context);
  }
}
