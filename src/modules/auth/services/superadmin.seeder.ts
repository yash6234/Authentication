import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../../roles/entities/role.entity';

@Injectable()
export class SuperadminSeeder implements OnModuleInit {
  private readonly logger = new Logger(SuperadminSeeder.name);

  constructor(
    @InjectRepository(Role) private readonly roles: Repository<Role>,
  ) {}

  async onModuleInit() {
    // Only ensure the SUPERADMIN role exists.
    // No specific email is hardcoded or read from env;
    // assignment happens via the /auth/setup/superadmin endpoint.
    let superRole = await this.roles.findOne({
      where: { roleKey: 'superadmin' },
    });
    if (!superRole) {
      superRole = this.roles.create({
        roleKey: 'superadmin',
        roleName: 'Super Admin',
      });
      superRole = await this.roles.save(superRole);
      this.logger.log('Superadmin role created');
    } else {
      this.logger.log('Superadmin role ensured');
    }
  }
}

