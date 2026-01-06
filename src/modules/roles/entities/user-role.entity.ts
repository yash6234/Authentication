import { Column, CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';

@Entity({ name: 'user_roles' })
export class UserRole {
  @PrimaryColumn('bigint', { name: 'user_id' })
  userId: string; // bigint maps to string in JS

  @PrimaryColumn('bigint', { name: 'role_id' })
  roleId: string;

  @CreateDateColumn({ type: 'timestamptz', name: 'granted_at' })
  grantedAt: Date;

  @Column({ type: 'bigint', name: 'updated_by', nullable: true })
  updatedBy?: string;
}
