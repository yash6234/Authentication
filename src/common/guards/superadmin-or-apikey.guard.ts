import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import * as jwt from 'jsonwebtoken';
import { Role } from '../../modules/roles/entities/role.entity';
import { UserRole } from '../../modules/roles/entities/user-role.entity';

@Injectable()
export class SuperadminOrApiKeyGuard implements CanActivate {
  constructor(private readonly dataSource: DataSource) {}

  private hasValidApiKey(req: any): boolean {
    try {
      const expected = (process.env.INTERNAL_API_KEY || '').trim();
      if (!expected) return false;
      // Check both lowercase and original case for header name
      const headers = req?.headers || {};
      const got = String(
        headers['x-api-key'] ||
        headers['X-Api-Key'] ||
        headers['X-API-KEY'] ||
        '',
      ).trim();
      return !!got && got === expected;
    } catch {
      return false;
    }
  }

  private async isSuperadminFromToken(req: any): Promise<boolean> {
    try {
      const headers = req?.headers || {};
      // Check multiple variations of the authorization header name (case-insensitive)
      const authHeader: string | undefined =
        headers.authorization ||
        headers.Authorization ||
        headers.AUTHORIZATION ||
        headers['authorization'] ||
        headers['Authorization'] ||
        headers['AUTHORIZATION'];
      
      if (!authHeader) return false;
      
      // Check if it starts with Bearer (case-insensitive)
      const normalizedHeader = authHeader.trim();
      if (!normalizedHeader.toLowerCase().startsWith('bearer ')) return false;
      
      const token = normalizedHeader.slice(7).trim();
      if (!token) return false;
      
      const secret = process.env.JWT_SECRET || 'dev-secret';
      const payload: any = jwt.verify(token, secret);
      
      const loginType = String(payload?.loginType || '').toUpperCase();
      if (loginType === 'SUPERADMIN') return true;

      const rolesFromToken: string[] = Array.isArray(payload?.roles)
        ? payload.roles
        : [];
      if (
        rolesFromToken.some(
          (r) => String(r || '').toLowerCase() === 'superadmin',
        )
      ) {
        return true;
      }
      
      const userId = payload?.userId;
      if (!userId) return false;
      
      const roles = await this.dataSource
        .getRepository(Role)
        .createQueryBuilder('r')
        .innerJoin(UserRole, 'ur', 'ur.roleId = r.roleId')
        .where('ur.userId = :userId', { userId })
        .getMany();
      return roles.some(
        (r) => String(r.roleKey || '').toLowerCase() === 'superadmin',
      );
    } catch (error) {
      // Log error for debugging (only in development)
      if (process.env.NODE_ENV !== 'production') {
        console.error('[SuperadminOrApiKeyGuard] Token verification failed:', error?.message || error);
      }
      return false;
    }
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    // Allow OPTIONS requests to pass through for CORS preflight
    if (req.method === 'OPTIONS') return true;
    if (this.hasValidApiKey(req)) return true;
    return await this.isSuperadminFromToken(req);
  }
}
