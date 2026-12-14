import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Permissions } from '../common/decorators/permissions.decorator';
import { RequireApp } from '../common/decorators/require-app.decorator';
import { PrincipalUser } from '../common/decorators/principal.decorator';
import { PERMISSIONS } from '../common/constants/permissions';
import { Principal } from '../common/interfaces/principal';
import { PagedResult } from '../common/dto/pagination';
import { actorFromPrincipal } from '../common/utils/audit-actor';
import { EmployeesService } from './employees.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { QueryEmployeeDto } from './dto/query-employee.dto';
import { EmployeeDetailDto, EmployeeListItemDto } from './dto/employee.dto';

@ApiTags('employees')
@RequireApp('EMPLOYEE_MASTER')
@Controller('hr/employees')
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  @Get()
  @Permissions(PERMISSIONS.EMPLOYEE_READ)
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'department', required: false })
  @ApiQuery({ name: 'position', required: false })
  @ApiQuery({ name: 'jobGrade', required: false })
  @ApiQuery({ name: 'employeeType', required: false })
  @ApiQuery({ name: 'employeeCategory', required: false })
  @ApiQuery({ name: 'officeLocation', required: false })
  @ApiQuery({ name: 'gender', required: false })
  @ApiQuery({ name: 'activeOnly', required: false })
  @ApiQuery({ name: 'sortBy', required: false })
  @ApiQuery({ name: 'include', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'pageSize', required: false })
  @ApiQuery({ name: 'all', required: false, description: 'Return all matching rows in a single page' })
  @ApiQuery({ name: 'detail', required: false, description: 'Include phone, address, dates and timestamps in the response' })
  list(@Query() query: QueryEmployeeDto): Promise<PagedResult<EmployeeListItemDto>> {
    return this.employeesService.list(query);
  }

  @Get('by-email/:email')
  @Permissions(PERMISSIONS.EMPLOYEE_READ)
  @ApiParam({ name: 'email', description: 'Employee email address' })
  byEmail(@Param('email') email: string): Promise<EmployeeDetailDto> {
    return this.employeesService.findByEmail(email);
  }

  @Get(':employeeCode')
  @Permissions(PERMISSIONS.EMPLOYEE_READ)
  detail(@Param('employeeCode') employeeCode: string): Promise<EmployeeDetailDto> {
    return this.employeesService.detail(employeeCode);
  }

  @Post()
  @Permissions(PERMISSIONS.EMPLOYEE_CREATE)
  create(
    @Body() dto: CreateEmployeeDto,
    @PrincipalUser() principal: Principal,
  ): Promise<EmployeeDetailDto> {
    return this.employeesService.create(dto, actorFromPrincipal(principal));
  }

  @Patch(':employeeCode')
  @Permissions(PERMISSIONS.EMPLOYEE_UPDATE)
  update(
    @Param('employeeCode') employeeCode: string,
    @Body() dto: UpdateEmployeeDto,
    @PrincipalUser() principal: Principal,
  ): Promise<EmployeeDetailDto> {
    return this.employeesService.update(employeeCode, dto, actorFromPrincipal(principal));
  }
}