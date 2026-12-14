import {
  IsDateString,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

export class CreateEmployeeDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^[A-Za-z0-9._-]+$/)
  @MaxLength(30)
  employeeCode!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name!: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(254)
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  address?: string;

  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @IsOptional()
  @IsDateString()
  startWorkingDate?: string;

  @IsOptional()
  @IsDateString()
  endWorkingDate?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  department!: string;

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
  @MaxLength(10)
  gender?: string;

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
  @MaxLength(30)
  area?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  sectionHead?: string;
}