export interface PageMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface Paged<T> {
  data: T[];
  meta: PageMeta;
}

export interface Ref {
  code: string;
  name: string;
}

export interface SectionHeadRef {
  employeeCode: string;
  name: string;
  department: Ref | null;
}

export interface EmployeeListItem {
  employeeCode: string;
  name: string;
  email: string | null;
  department: Ref;
  position: Ref | null;
  jobGrade: Ref | null;
  gender: Ref | null;
  employeeType: Ref | null;
  employeeCategory: Ref | null;
  officeLocation: Ref | null;
  sectionHead: SectionHeadRef | null;
}

export interface EmployeeDetail extends EmployeeListItem {
  phone: string | null;
  address: string | null;
  dateOfBirth: string | null;
  startWorkingDate: string | null;
  endWorkingDate: string | null;
  area: Ref | null;
  createdAt: string;
  updatedAt: string;
}

export interface Master {
  code: string;
  name: string;
  status: string;
  level: number | null;
  address: string | null;
  area?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type AppCode = "EMAIL_PORTAL" | "EMPLOYEE_MASTER";
export type AppRole = "ADMIN" | "HR";

export interface UserAppAccess {
  appCode: AppCode;
  role: AppRole;
  isDefault: boolean;
}

export interface AuditLog {
  id: number;
  actorType: string;
  actorName: string;
  action: string;
  entityType: string;
  entityKey: string;
  beforeData: Record<string, unknown> | null;
  afterData: Record<string, unknown> | null;
  createdAt: string;
}

export interface AdminUser {
  id: number;
  email: string;
  name: string;
  role: string;
  status: string;
  apps: UserAppAccess[];
  createdAt: string;
  updatedAt: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
  expiresIn: number;
}

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  role: string;
  status: string;
  apps: UserAppAccess[];
  defaultApp: AppCode | null;
}

export interface EmployeeCreatePayload {
  employeeCode: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  dateOfBirth?: string;
  startWorkingDate?: string;
  endWorkingDate?: string;
  department: string;
  position?: string;
  jobGrade?: string;
  gender?: string;
  employeeType?: string;
  employeeCategory?: string;
  area?: string;
  officeLocation?: string;
  sectionHead?: string;
}

export type EmployeeUpdatePayload = Partial<EmployeeCreatePayload>;