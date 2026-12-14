import { Controller, Get, Query } from '@nestjs/common';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import { RequireApp } from '../common/decorators/require-app.decorator';
import { PagedResult } from '../common/dto/pagination';
import { QueryEmployeeDto } from './dto/query-employee.dto';
import { EmployeeListItemDto } from './dto/employee.dto';
import { EmployeesService } from './employees.service';

@ApiTags('employee-lookup')
@RequireApp('EMAIL_PORTAL')
@Controller('employees')
export class EmployeeLookupController {
  constructor(private readonly employeesService: EmployeesService) {}

  @Get()
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'all', required: false })
  @ApiQuery({ name: 'activeOnly', required: false })
  list(
    @Query() query: QueryEmployeeDto,
  ): Promise<PagedResult<EmployeeListItemDto>> {
    return this.employeesService.list(query);
  }
}
