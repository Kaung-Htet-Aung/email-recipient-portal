import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Permissions } from '../common/decorators/permissions.decorator';
import { RequireApp } from '../common/decorators/require-app.decorator';
import { PERMISSIONS } from '../common/constants/permissions';
import { MastersService } from './masters.service';
import { BaseMastersController } from './base-master.controller';
import { MasterDto } from './dto/master.dto';

@ApiTags('master')
@RequireApp('EMPLOYEE_MASTER')
@Controller('hr/master/genders')
export class GendersController extends BaseMastersController {
  constructor(service: MastersService) {
    super(service, 'gender', '', '');
  }

  @Get()
  @Permissions(PERMISSIONS.GENDER_READ)
  list(): Promise<MasterDto[]> {
    return this.listInternal();
  }
}