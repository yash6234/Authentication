/**
 * DTO for creating roles.
 * Used by RolesController to define new roles.
 */
export class CreateRoleDto {
  roleKey!: string;
  roleName!: string;
}
