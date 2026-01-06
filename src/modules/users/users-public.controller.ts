import { Controller, Get, Query } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Authentication } from '../auth/entities/authentication.entity';
import { Role } from '../roles/entities/role.entity';
import { UserRole } from '../roles/entities/user-role.entity';
import { User } from './entities/user.entity';

@Controller('users-public')
export class UsersPublicController {
  constructor(
    @InjectRepository(Authentication)
    private readonly auth: Repository<Authentication>,
  ) {}

  @Get('is-superadmin')
  async isSuperadmin(@Query('email') email?: string) {
    const e = String(email || '')
      .trim()
      .toLowerCase();
    if (!e) return { ok: false, superadmin: false };
    const cnt = await this.auth
      .createQueryBuilder('a')
      .innerJoin(User, 'u', 'u.userId = a.userId')
      .innerJoin(UserRole, 'ur', 'ur.userId = u.userId')
      .innerJoin(Role, 'r', 'r.roleId = ur.roleId')
      .where('LOWER(COALESCE(u.email, a.email)) = :email', { email: e })
      .andWhere('LOWER(r.roleKey) = :roleKey', { roleKey: 'superadmin' })
      .getCount();
    return { ok: true, superadmin: cnt > 0 };
  }
}
