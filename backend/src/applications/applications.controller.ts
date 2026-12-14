import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Body,
  Param,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { ApplicationsService } from './applications.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';
import { RequireApp } from '../common/decorators/require-app.decorator';
import { PrincipalUser } from '../common/decorators/principal.decorator';
import { Principal } from '../common/interfaces/principal';

@ApiTags('Applications')
@ApiBearerAuth()
@RequireApp('EMAIL_PORTAL')
@Controller('applications')
export class ApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  @Get()
  @ApiOperation({ summary: 'List all applications' })
  findAll() {
    return this.applicationsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get application by ID' })
  @ApiParam({ name: 'id', type: String })
  findOne(@Param('id') id: string) {
    return this.applicationsService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new application' })
  create(
    @Body() dto: CreateApplicationDto,
    @PrincipalUser() principal: Principal,
  ) {
    return this.applicationsService.create(dto, principal.id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update an application' })
  @ApiParam({ name: 'id', type: String })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateApplicationDto,
    @PrincipalUser() principal: Principal,
  ) {
    return this.applicationsService.update(id, dto, principal.id);
  }

  @Patch(':id/toggle-status')
  @ApiOperation({ summary: 'Toggle application status' })
  @ApiParam({ name: 'id', type: String })
  toggleStatus(
    @Param('id') id: string,
    @PrincipalUser() principal: Principal,
  ) {
    return this.applicationsService.toggleStatus(id, principal.id);
  }
}
