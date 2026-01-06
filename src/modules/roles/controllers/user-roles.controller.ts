import { Body, Controller, Delete, Get, Post, Query } from '@nestjs/common';
import { UserRolesService } from '../services/user-roles.service';
import { AssignRoleDto } from '../../../common/dtos/assign-role.dto';

/**
 * UserRolesController manages the assignment of roles to users.
 * Handles role-user relationship operations.
 */
@Controller('user-roles')
export class UserRolesController {
  constructor(private readonly userRolesService: UserRolesService) {}

  /**
   * Retrieve all role assignments.
   */
  @Get()
  listAll() {
    return this.userRolesService.findAllAssignments();
  }

  /**
   * Retrieve all roles assigned to a specific user.
   * @param userId - The user ID to query
   */
  @Get('by-user')
  listByUser(@Query('userId') userId: string) {
    return this.userRolesService.listRolesForUser(userId);
  }

  /**
   * Assign a role to a user.
   * @param dto - Role assignment data
   */
  @Post()
  assign(@Body() dto: AssignRoleDto) {
    return this.userRolesService.assignRole(
      dto.userId,
      dto.roleId,
      dto.updatedBy,
    );
  }

  /**
   * Remove a role from a user.
   * @param dto - Role removal data
   */
  @Delete()
  remove(@Body() dto: AssignRoleDto) {
    return this.userRolesService.removeRole(dto.userId, dto.roleId);
  }
}
