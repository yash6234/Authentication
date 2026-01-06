import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { RolesService } from './roles.service';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CreateRoleDto } from '../../common/dtos/create-role.dto';

/**
 * RolesController manages role definitions.
 * Handles CRUD operations for roles and role-related queries.
 */
@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  /**
   * Retrieve all roles.
   */
  @Get()
  findAll() {
    return this.rolesService.findAll();
  }

  /**
   * Create a new role.
   * @param dto - Role creation data
   */
  @Post()
  create(@Body() dto: CreateRoleDto) {
    return this.rolesService.create(dto.roleKey, dto.roleName);
  }

  /**
   * Delete a role (superadmin only).
   * @param roleId - ID of the role to delete
   */
  @UseGuards(RolesGuard)
  @Roles('superadmin')
  @Delete(':roleId')
  remove(@Param('roleId') roleId: string) {
    return this.rolesService.remove(roleId);
  }
}
