import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserRole } from '../entities/user-role.entity';
import { Role } from '../entities/role.entity';

/**
 * UserRolesService manages role assignments to users.
 * Handles assignment, removal, and querying of user roles.
 */
@Injectable()
export class UserRolesService {
  constructor(
    @InjectRepository(UserRole)
    private readonly userRoleRepository: Repository<UserRole>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
  ) {}

  /**
   * Assign a role to a user.
   * Creates or updates the assignment.
   * @param userId - User ID
   * @param roleId - Role ID
   * @param updatedBy - Optional user ID who made the assignment
   * @returns The created/updated UserRole record
   * @throws ConflictException if user_id or role_id is invalid
   */
  async assignRole(
    userId: string,
    roleId: string,
    updatedBy?: string,
  ): Promise<UserRole> {
    try {
      await this.userRoleRepository.upsert(
        { userId, roleId, updatedBy },
        {
          conflictPaths: ['userId', 'roleId'],
          skipUpdateIfNoValuesChanged: true,
        },
      );

      const assignment = await this.userRoleRepository.findOneOrFail({
        where: { userId, roleId },
      });

      return assignment;
    } catch (error: any) {
      // PostgreSQL foreign key constraint violation
      if (error?.code === '23503') {
        throw new ConflictException('Invalid user_id or role_id');
      }
      throw error;
    }
  }

  /**
   * Remove a role from a user.
   * @param userId - User ID
   * @param roleId - Role ID
   * @returns Object containing number of removed assignments
   */
  async removeRole(
    userId: string,
    roleId: string,
  ): Promise<{ removed: number }> {
    const result = await this.userRoleRepository.delete({
      userId,
      roleId,
    });

    return { removed: result.affected ?? 0 };
  }

  /**
   * Retrieve all roles assigned to a specific user.
   * @param userId - User ID to query
   * @returns Array of Role objects assigned to the user
   */
  async listRolesForUser(userId: string): Promise<Role[]> {
    return this.roleRepository
      .createQueryBuilder('r')
      .innerJoin(UserRole, 'ur', 'ur.roleId = r.roleId')
      .where('ur.userId = :userId', { userId })
      .orderBy('r.roleKey', 'ASC')
      .getMany();
  }

  /**
   * Retrieve all user-role assignments.
   * @returns All UserRole records
   */
  findAllAssignments(): Promise<UserRole[]> {
    return this.userRoleRepository.find();
  }
}
