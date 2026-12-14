import { Type } from 'class-transformer';
import { IsBoolean, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination';

export class QueryEmployeeDto extends PaginationQueryDto {
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  all?: boolean;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  detail?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  search?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  department?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  position?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  jobGrade?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  employeeType?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  employeeCategory?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  officeLocation?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  gender?: string;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  activeOnly?: boolean;

  @IsOptional()
  @IsIn(['employeeCode', 'name', 'createdAt'])
  sortBy?: string = 'name';

  @IsOptional()
  @IsIn(['sectionHead'])
  include?: string;
}