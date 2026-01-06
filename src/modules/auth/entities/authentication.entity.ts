import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'authentication' })
export class Authentication {
  @PrimaryGeneratedColumn('increment', { type: 'bigint', name: 'auth_id' })
  authId: string;

  @Column({ type: 'bigint', name: 'user_id', nullable: true })
  userId?: string;

  @Column({ type: 'varchar', length: 255, name: 'email', unique: true })
  email: string;

  @Column({ type: 'varchar', length: 255, name: 'password_solid' })
  passwordSolid: string;

  @Column({ type: 'boolean', name: 'is_active', default: true })
  isActive: boolean;

  @Column({ type: 'varchar', length: 30, name: 'phone', nullable: true })
  phone?: string;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @Column({ type: 'timestamptz', name: 'last_login_at', nullable: true })
  lastLoginAt?: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  updatedAt: Date;
}
