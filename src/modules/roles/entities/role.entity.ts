import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ name: 'roles' })
export class Role {
  @PrimaryGeneratedColumn('increment', { type: 'bigint', name: 'role_id' })
  roleId: string; // bigint maps to string in JS

  @Column({ type: 'varchar', length: 80, name: 'role_key', unique: true })
  roleKey: string;

  @Column({ type: 'varchar', length: 120, name: 'role_name' })
  roleName: string;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;
}
