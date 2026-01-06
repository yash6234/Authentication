import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ name: 'auth_email_otp' })
export class EmailOtp {
  @PrimaryGeneratedColumn('increment', { type: 'bigint', name: 'otp_id' })
  otpId: string;

  @Column({ type: 'varchar', length: 255, name: 'email' })
  email: string;

  @Column({ type: 'varchar', length: 16, name: 'code' })
  code: string;

  @Column({ type: 'varchar', length: 32, name: 'purpose', default: 'verify' })
  purpose: string; // e.g., 'verify', 'reset'

  @Column({ type: 'timestamptz', name: 'expires_at' })
  expiresAt: Date;

  @Column({ type: 'timestamptz', name: 'consumed_at', nullable: true })
  consumedAt?: Date;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;
}
