/**
 * DTO for creating authentication records.
 * Used by AuthController for creating new authentication entries.
 */
export class CreateAuthDto {
  email!: string;
  passwordSolid!: string;
  phone!: string;
  userId?: string;
}
