import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { DataSource } from 'typeorm';
import * as jwt from 'jsonwebtoken';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { Role } from '../../modules/roles/entities/role.entity';
import { UserRole } from '../../modules/roles/entities/user-role.entity';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly dataSource: DataSource,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = (
      this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) || []
    ).map((r) => r.toLowerCase());
    if (required.length === 0) return true; // no role required

    const req = context.switchToHttp().getRequest();
    const authHeader: string | undefined = req.headers?.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
    const token = authHeader.slice(7);
    const secret = process.env.JWT_SECRET || 'dev-secret';
    let userId: string | undefined;
    let loginType: string | undefined;
    try {
      const payload: any = jwt.verify(token, secret);
      userId = payload?.userId;
      loginType = payload?.loginType;
    } catch {
      return false;
    }

    // Fast-path: SUPERADMIN in token payload
    if (loginType && String(loginType).toUpperCase() === 'SUPERADMIN')
      return true;

    // If userId is missing, cannot check roles
    if (!userId) return false;

    try {
      const roles = await this.dataSource
        .getRepository(Role)
        .createQueryBuilder('r')
        .innerJoin(UserRole, 'ur', 'ur.roleId = r.roleId')
        .where('ur.userId = :userId', { userId })
        .getMany();
      const have = new Set(
        roles.map((r) => (r.roleKey || '').toLowerCase()),
      );
      return required.some((r) => have.has(r));
    } catch {
      return false;
    }
  }
}
