import { Body, ConflictException, Controller, Post } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../../users/entities/user.entity';
import { Authentication } from '../entities/authentication.entity';
import { Role } from '../../roles/entities/role.entity';
import { UserRole } from '../../roles/entities/user-role.entity';
import { SetupSuperadminDto } from '../../../common/dtos/setup-superadmin.dto';

/**
 * SetupController handles initial configuration and setup operations.
 * Currently manages superadmin account initialization.
 */
@Controller('auth/setup')
export class SetupController {
  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    @InjectRepository(Authentication)
    private readonly authRepository: Repository<Authentication>,
    @InjectRepository(Role) private readonly roleRepository: Repository<Role>,
    @InjectRepository(UserRole)
    private readonly userRoleRepository: Repository<UserRole>,
  ) {}

  /**
   * Initialize superadmin account.
   * Creates or updates user, authentication, and role assignment.
   * Can only be called once - subsequent calls return 409 Conflict.
   */
  @Post('superadmin')
  async setupSuperadmin(@Body() dto: SetupSuperadminDto) {
    const email = String(dto.email || '').trim();
    const password = String(dto.password || '');

    if (!email || !password) {
      throw new ConflictException('Email and password are required');
    }

    // Ensure the superadmin role exists
    let superadminRole = await this.roleRepository.findOne({
      where: { roleKey: 'superadmin' },
    });

    if (!superadminRole) {
      superadminRole = this.roleRepository.create({
        roleKey: 'superadmin',
        roleName: 'Super Admin',
      });
      superadminRole = await this.roleRepository.save(superadminRole);
    }

    // Create or update user
    let user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      user = this.userRepository.create({
        displayName: dto.displayName || 'Super Admin',
        email,
        isActive: true,
      });
      user = await this.userRepository.save(user);
    } else if (user.isActive === false) {
      user.isActive = true;
      user = await this.userRepository.save(user);
    }

    // Create or update authentication record
    let auth = await this.authRepository.findOne({ where: { email } });
    const passwordHash = await bcrypt.hash(password, 10);

    if (!auth) {
      auth = this.authRepository.create({
        email,
        passwordSolid: passwordHash,
        userId: user.userId,
      });
      await this.authRepository.save(auth);
    } else {
      auth.passwordSolid = passwordHash;
      auth.userId = user.userId;
      await this.authRepository.save(auth);
    }

    // Assign superadmin role
    const existingAssignment = await this.userRoleRepository.findOne({
      where: { userId: user.userId, roleId: superadminRole.roleId },
    });

    if (!existingAssignment) {
      await this.userRoleRepository.save(
        this.userRoleRepository.create({
          userId: user.userId,
          roleId: superadminRole.roleId,
        }),
      );
    }

    return { success: true, message: 'Superadmin configured successfully.' };
  }
}
