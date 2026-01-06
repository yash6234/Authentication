import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'accounts' })
export class Account {
  @PrimaryGeneratedColumn('increment', { type: 'bigint', name: 'account_id' })
  accountId: string; // bigint maps to string in JS

  @Column({ type: 'text', name: 'client_name' })
  clientName: string;

  @Column({ type: 'text', name: 'account_name' })
  accountName: string;

  @Column({ type: 'text', name: 'gst_number', nullable: true })
  gstNumber?: string | null;

  @Column({ type: 'text', name: 'contact_email', nullable: true })
  contactEmail?: string | null;

  @Column({ type: 'text', name: 'contact_phone', nullable: true })
  contactPhone?: string | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  updatedAt: Date;
}
