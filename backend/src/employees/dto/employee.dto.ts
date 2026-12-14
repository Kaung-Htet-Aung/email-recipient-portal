export interface RefDto {
  code: string;
  name: string;
}

export interface SectionHeadRefDto {
  employeeCode: string;
  name: string;
  department: RefDto | null;
}

export interface EmployeeListItemDto {
  employeeCode: string;
  name: string;
  email: string | null;
  department: RefDto;
  position: RefDto | null;
  jobGrade: RefDto | null;
  gender: RefDto | null;
  employeeType: RefDto | null;
  employeeCategory: RefDto | null;
  officeLocation: RefDto | null;
  sectionHead: SectionHeadRefDto | null;
}

export interface EmployeeDetailDto extends EmployeeListItemDto {
  phone: string | null;
  address: string | null;
  dateOfBirth: string | null;
  startWorkingDate: string | null;
  endWorkingDate: string | null;
  area: RefDto | null;
  createdAt: string;
  updatedAt: string;
}