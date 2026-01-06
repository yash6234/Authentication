import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'projects_details' })
export class ProjectDetail {
  @PrimaryGeneratedColumn('increment', { type: 'integer', name: 'id' })
  id!: number;

  @Column({ type: 'varchar', length: 150, name: 'project_title' })
  projectTitle!: string;

  @Column({ type: 'varchar', length: 150, name: 'client', nullable: true })
  client?: string | null;

  @Column({ type: 'varchar', length: 100, name: 'category', nullable: true })
  category?: string | null;

  @Column({ type: 'text', name: 'description', nullable: true })
  description?: string | null;

  @Column({ type: 'text', array: true, name: 'technologies', nullable: true })
  technologies?: string[] | null;

  @Column({ type: 'text', array: true, name: 'images', nullable: true })
  images?: string[] | null;

  @Column({ type: 'varchar', length: 100, name: 'project_type', nullable: true })
  projectType?: string | null;

  @Column({ type: 'varchar', length: 100, name: 'industry_application', nullable: true })
  industryApplication?: string | null;

  @Column({ type: 'varchar', length: 150, name: 'team_or_author', nullable: true })
  teamOrAuthor?: string | null;

  @Column({ type: 'varchar', length: 50, name: 'duration', nullable: true })
  duration?: string | null;

  @Column({ type: 'int', name: 'project_year', nullable: true })
  projectYear?: number | null;

  @Column({ type: 'text', array: true, name: 'download_links', nullable: true })
  downloadLinks?: string[] | null;

  @Column({ type: 'text', array: true, name: 'tags', nullable: true })
  tags?: string[] | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  updatedAt!: Date;
}

