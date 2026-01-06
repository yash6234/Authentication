import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req: any = context.switchToHttp().getRequest();
    const expected = (process.env.INTERNAL_API_KEY || '').trim();
    if (!expected) return false;
    const got = String(req?.headers?.['x-api-key'] || '').trim();
    return !!got && got === expected;
  }
}

