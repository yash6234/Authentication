/**
 * DTO for setting up a superadmin account.
 * Used by SetupController to initialize superadmin access.
 */
export class SetupSuperadminDto {
  email!: string;
  password!: string;
  displayName?: string;
}
