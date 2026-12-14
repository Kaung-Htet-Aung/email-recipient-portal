export const PERMISSIONS = {
  EMPLOYEE_READ: 'employee:read',
  EMPLOYEE_CREATE: 'employee:create',
  EMPLOYEE_UPDATE: 'employee:update',
  EMPLOYEE_DEACTIVATE: 'employee:deactivate',

  DEPARTMENT_READ: 'department:read',
  DEPARTMENT_CREATE: 'department:create',
  DEPARTMENT_UPDATE: 'department:update',

  POSITION_READ: 'position:read',
  POSITION_CREATE: 'position:create',
  POSITION_UPDATE: 'position:update',

  JOB_GRADE_READ: 'job-grade:read',
  JOB_GRADE_CREATE: 'job-grade:create',
  JOB_GRADE_UPDATE: 'job-grade:update',

  EMPLOYEE_TYPE_READ: 'employee-type:read',
  EMPLOYEE_TYPE_CREATE: 'employee-type:create',
  EMPLOYEE_TYPE_UPDATE: 'employee-type:update',

  EMPLOYEE_CATEGORY_READ: 'employee-category:read',
  EMPLOYEE_CATEGORY_CREATE: 'employee-category:create',
  EMPLOYEE_CATEGORY_UPDATE: 'employee-category:update',

  OFFICE_LOCATION_READ: 'office-location:read',
  OFFICE_LOCATION_CREATE: 'office-location:create',
  OFFICE_LOCATION_UPDATE: 'office-location:update',

  AREA_READ: 'area:read',
  AREA_CREATE: 'area:create',
  AREA_UPDATE: 'area:update',

  GENDER_READ: 'gender:read',

  AUDIT_READ: 'audit:read',
  USER_MANAGE: 'user:manage',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ALL_PERMISSIONS: readonly string[] = Object.values(
  PERMISSIONS,
) as readonly string[];

const HR_PERMISSIONS: readonly string[] = [
  PERMISSIONS.EMPLOYEE_READ,
  PERMISSIONS.EMPLOYEE_CREATE,
  PERMISSIONS.EMPLOYEE_UPDATE,
  PERMISSIONS.EMPLOYEE_DEACTIVATE,
  PERMISSIONS.DEPARTMENT_READ,
  PERMISSIONS.DEPARTMENT_CREATE,
  PERMISSIONS.DEPARTMENT_UPDATE,
  PERMISSIONS.POSITION_READ,
  PERMISSIONS.POSITION_CREATE,
  PERMISSIONS.POSITION_UPDATE,
  PERMISSIONS.JOB_GRADE_READ,
  PERMISSIONS.JOB_GRADE_CREATE,
  PERMISSIONS.JOB_GRADE_UPDATE,
  PERMISSIONS.EMPLOYEE_TYPE_READ,
  PERMISSIONS.EMPLOYEE_TYPE_CREATE,
  PERMISSIONS.EMPLOYEE_TYPE_UPDATE,
  PERMISSIONS.EMPLOYEE_CATEGORY_READ,
  PERMISSIONS.EMPLOYEE_CATEGORY_CREATE,
  PERMISSIONS.EMPLOYEE_CATEGORY_UPDATE,
  PERMISSIONS.OFFICE_LOCATION_READ,
  PERMISSIONS.OFFICE_LOCATION_CREATE,
  PERMISSIONS.OFFICE_LOCATION_UPDATE,
  PERMISSIONS.AREA_READ,
  PERMISSIONS.AREA_CREATE,
  PERMISSIONS.AREA_UPDATE,
  PERMISSIONS.GENDER_READ,
  PERMISSIONS.AUDIT_READ,
];

export function permissionsForRole(role: string): string[] {
  if (role === 'ADMIN') {
    return [...ALL_PERMISSIONS];
  }
  if (role === 'HR') {
    return [...HR_PERMISSIONS];
  }
  return [];
}
