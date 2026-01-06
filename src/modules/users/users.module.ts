import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { UsersPublicController } from './users-public.controller';
import { User } from './entities/user.entity';
import { Authentication } from '../auth/entities/authentication.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Authentication])],
  controllers: [UsersController, UsersPublicController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
