import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeleteResult, Repository } from 'typeorm';
import { Role } from './entities/role.entity';
import { UserRole } from './entities/user-role.entity';

/**
 * RolesService handles role management including:
 * - Role CRUD operations
 * - Role deletion with cascading cleanup of user role assignments
 */
@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(UserRole)
    private readonly userRoleRepository: Repository<UserRole>,
  ) {}

  /**
   * Retrieve all roles.
   */
  findAll(): Promise<Role[]> {
    return this.roleRepository.find();
  }

  /**
   * Create a new role with unique roleKey.
   * @param roleKey - Unique identifier for the role (e.g., 'admin', 'user')
   * @param roleName - Human-readable role name
   * @throws ConflictException if roleKey already exists
   */
  async create(roleKey: string, roleName: string): Promise<Role> {
    const newRole = this.roleRepository.create({ roleKey, roleName });

    try {
      const savedRole = await this.roleRepository.save(newRole);
      return savedRole;
    } catch (error: any) {
      // PostgreSQL unique constraint violation
      if (error?.code === '23505') {
        throw new ConflictException('role_key must be unique');
      }
      throw error;
    }
  }

  /**
   * Delete a role and all associated user role assignments.
   * @param roleId - ID of the role to delete
   * @returns Object containing total number of deleted records
   */
  async remove(roleId: string): Promise<{ removed: number }> {
    // Delete all user-role assignments for this role
    const userRoleDeletions: DeleteResult =
      await this.userRoleRepository.delete({
        roleId,
      });

    // Delete the role itself
    const roleDeletions: DeleteResult = await this.roleRepository.delete({
      roleId,
    });

    const totalDeleted =
      (userRoleDeletions.affected ?? 0) + (roleDeletions.affected ?? 0);

    return { removed: totalDeleted };
  }
}
