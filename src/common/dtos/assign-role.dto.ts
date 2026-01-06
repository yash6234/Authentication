/**
 * DTO for assigning roles to users.
 * Used by UserRolesController for role management operations.
 */
export class AssignRoleDto {
  userId!: string;
  roleId!: string;
  updatedBy?: string;
}
