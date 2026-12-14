import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Permissions } from '../common/decorators/permissions.decorator';
import { RequireApp } from '../common/decorators/require-app.decorator';
import { PrincipalUser } from '../common/decorators/principal.decorator';
import { PERMISSIONS } from '../common/constants/permissions';
import { Principal } from '../common/interfaces/principal';
import { actorFromPrincipal } from '../common/utils/audit-actor';
import { UsersService, AdminUserDto } from './users.service';
import { CreateAdminUserDto } from './dto/create-admin-user.dto';
import { UpdateAdminUserDto } from './dto/update-admin-user.dto';

@ApiTags('users')
@RequireApp('EMAIL_PORTAL')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Permissions(PERMISSIONS.USER_MANAGE)
  list(): Promise<AdminUserDto[]> {
    return this.usersService.list();
  }

  @Post()
  @Permissions(PERMISSIONS.USER_MANAGE)
  create(
    @Body() dto: CreateAdminUserDto,
    @PrincipalUser() principal: Principal,
  ): Promise<AdminUserDto> {
    return this.usersService.create(dto, actorFromPrincipal(principal));
  }

  @Patch(':id')
  @Permissions(PERMISSIONS.USER_MANAGE)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAdminUserDto,
    @PrincipalUser() principal: Principal,
  ): Promise<AdminUserDto> {
    return this.usersService.update(id, dto, actorFromPrincipal(principal), principal.id);
  }
}