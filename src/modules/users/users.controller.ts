import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Put,
  Post,
  BadRequestException,
} from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Post()
  add(@Body() body: any) {
    return this.usersService.add(body);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.usersService.update(id, body);
  }

  // Compatibility: allow update with id in the body (PUT /users)
  @Put()
  updateByBody(@Body() body: any) {
    const id =
      body?.id ??
      body?.userId ??
      body?.user_id ??
      body?.authId ??
      body?.auth_id;
    if (!id) {
      throw new BadRequestException('Missing id for update');
    }
    return this.usersService.update(String(id), body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
