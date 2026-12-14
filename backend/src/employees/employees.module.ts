import { Module } from '@nestjs/common';
import { EmployeesService } from './employees.service';
import { EmployeesController } from './employees.controller';
import { EmployeeLookupController } from './employee-lookup.controller';

@Module({
  controllers: [EmployeesController, EmployeeLookupController],
  providers: [EmployeesService],
  exports: [EmployeesService],
})
export class EmployeesModule {}