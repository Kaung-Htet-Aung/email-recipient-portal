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
@Controller('hr/master/office-locations')
export class OfficeLocationsController extends BaseMastersController {
  constructor(service: MastersService) {
    super(service, 'officeLocation', ACTIONS.OFFICE_LOCATION_CREATED, ACTIONS.OFFICE_LOCATION_UPDATED);
  }

  @Get()
  @Permissions(PERMISSIONS.OFFICE_LOCATION_READ)
  list() {
    return this.listInternal();
  }

  @Post()
  @Permissions(PERMISSIONS.OFFICE_LOCATION_CREATE)
  create(@Body() dto: CreateMasterDto, @PrincipalUser() principal: Principal) {
    return this.createInternal(dto, principal);
  }

  @Patch(':code')
  @Permissions(PERMISSIONS.OFFICE_LOCATION_UPDATE)
  update(
    @Param('code') code: string,
    @Body() dto: UpdateMasterDto,
    @PrincipalUser() principal: Principal,
  ) {
    return this.updateInternal(code, dto, principal);
  }
}