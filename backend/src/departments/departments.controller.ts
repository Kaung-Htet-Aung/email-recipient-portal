import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Body,
  Param,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { DepartmentsService } from './departments.service';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';
import { RequireApp } from '../common/decorators/require-app.decorator';
import { PrincipalUser } from '../common/decorators/principal.decorator';
import { Principal } from '../common/interfaces/principal';

@ApiTags('Departments')
@ApiBearerAuth()
@RequireApp('EMAIL_PORTAL')
@Controller('departments')
export class DepartmentsController {
  constructor(private readonly departmentsService: DepartmentsService) {}

  @Get()
  @ApiOperation({ summary: 'List all departments' })
  findAll() {
    return this.departmentsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get department by ID' })
  @ApiParam({ name: 'id', type: String })
  findOne(@Param('id') id: string) {
    return this.departmentsService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a department' })
  create(
    @Body() dto: CreateDepartmentDto,
    @PrincipalUser() principal: Principal,
  ) {
    return this.departmentsService.create(dto, principal.id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a department' })
  @ApiParam({ name: 'id', type: String })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateDepartmentDto,
    @PrincipalUser() principal: Principal,
  ) {
    return this.departmentsService.update(id, dto, principal.id);
  }

  @Patch(':id/toggle-status')
  @ApiOperation({ summary: 'Toggle department status' })
  @ApiParam({ name: 'id', type: String })
  toggleStatus(
    @Param('id') id: string,
    @PrincipalUser() principal: Principal,
  ) {
    return this.departmentsService.toggleStatus(id, principal.id);
  }
}
