import { Module } from '@nestjs/common';
import { MastersService } from './masters.service';
import { DepartmentsController } from './departments.controller';
import { PositionsController } from './positions.controller';
import { JobGradesController } from './job-grades.controller';
import { EmployeeTypesController } from './employee-types.controller';
import { EmployeeCategoriesController } from './employee-categories.controller';
import { OfficeLocationsController } from './office-locations.controller';
import { AreasController } from './areas.controller';
import { GendersController } from './genders.controller';

@Module({
  controllers: [
    DepartmentsController,
    PositionsController,
    JobGradesController,
    EmployeeTypesController,
    EmployeeCategoriesController,
    OfficeLocationsController,
    AreasController,
    GendersController,
  ],
  providers: [MastersService],
  exports: [MastersService],
})
export class MastersModule {}