import {
  IsDateString,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class UpdateEmployeeDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name?: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(254)
  email?: string | null;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  phone?: string | null;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  address?: string | null;

  @IsOptional()
  @IsDateString()
  dateOfBirth?: string | null;

  @IsOptional()
  @IsDateString()
  startWorkingDate?: string | null;

  @IsOptional()
  @IsDateString()
  endWorkingDate?: string | null;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  department?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  position?: string | null;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  jobGrade?: string | null;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  gender?: string | null;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  employeeType?: string | null;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  employeeCategory?: string | null;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  officeLocation?: string | null;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  area?: string | null;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  sectionHead?: string | null;
}