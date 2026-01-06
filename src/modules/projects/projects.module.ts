import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectDetail } from './entities/project-detail.entity';
import { ProjectsController } from './projects.controller';
import { ValidationService } from '../../common/services/validation.service';

@Module({
  imports: [TypeOrmModule.forFeature([ProjectDetail])],
  controllers: [ProjectsController],
  providers: [ValidationService],
  exports: [TypeOrmModule],
})
export class ProjectsModule {}
