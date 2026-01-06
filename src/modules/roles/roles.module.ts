import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Role } from './entities/role.entity';
import { UserRole } from './entities/user-role.entity';
import { RolesService } from './roles.service';
import { RolesController } from './roles.controller';
import { RolesGuard } from '../../common/guards/roles.guard';
import { UserRolesService } from './services/user-roles.service';
import { UserRolesController } from './controllers/user-roles.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Role, UserRole])],
  providers: [RolesService, UserRolesService, RolesGuard],
  controllers: [RolesController, UserRolesController],
  exports: [RolesService, UserRolesService],
})
export class RolesModule {}
