import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Permissions } from '../common/decorators/permissions.decorator';
import { RequireApp } from '../common/decorators/require-app.decorator';
import { PrincipalUser } from '../common/decorators/principal.decorator';
import { PERMISSIONS } from '../common/constants/permissions';
import { Principal } from '../common/interfaces/principal';
import { ACTIONS } from '../audit-log/actions';
import { MastersService } from './masters.service';
import { BaseMastersController } from './base-master.controller';
import { CreateMasterDto } from './dto/create-master.dto';
import { UpdateMasterDto } from './dto/update-master.dto';

@ApiTags('master')
@RequireApp('EMPLOYEE_MASTER')
@Controller('hr/master/employee-types')
export class EmployeeTypesController extends BaseMastersController {
  constructor(service: MastersService) {
    super(service, 'employeeType', ACTIONS.EMPLOYEE_TYPE_CREATED, ACTIONS.EMPLOYEE_TYPE_UPDATED);
  }

  @Get()
  @Permissions(PERMISSIONS.EMPLOYEE_TYPE_READ)
  list() {
    return this.listInternal();
  }

  @Post()
  @Permissions(PERMISSIONS.EMPLOYEE_TYPE_CREATE)
  create(@Body() dto: CreateMasterDto, @PrincipalUser() principal: Principal) {
    return this.createInternal(dto, principal);
  }

  @Patch(':code')
  @Permissions(PERMISSIONS.EMPLOYEE_TYPE_UPDATE)
  update(
    @Param('code') code: string,
    @Body() dto: UpdateMasterDto,
    @PrincipalUser() principal: Principal,
  ) {
    return this.updateInternal(code, dto, principal);
  }
}