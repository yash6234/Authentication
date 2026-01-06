import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ name: 'users' })
export class User {
  @PrimaryGeneratedColumn('increment', { type: 'bigint', name: 'user_id' })
  userId: string; // bigint maps to string in JS

  @Column({ type: 'varchar', length: 120, name: 'display_name' })
  displayName: string;

  @Column({ type: 'varchar', length: 255, name: 'email', unique: true })
  email: string;

  @Column({
    type: 'varchar',
    length: 500,
    name: 'display_image',
    nullable: true,
  })
  displayImage?: string;

  @Column({ type: 'boolean', name: 'is_active', default: false })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;
}
