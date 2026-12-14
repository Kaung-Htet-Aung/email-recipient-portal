export type AppCode = 'EMAIL_PORTAL' | 'EMPLOYEE_MASTER';
export type AppRole = 'ADMIN' | 'HR';

export interface UserRoleAppAccess {
  appCode: AppCode;
  role: AppRole;
  isDefault: boolean;
}

const APP_ROLES: Record<AppCode, readonly AppRole[]> = {
  EMAIL_PORTAL: ['ADMIN'],
  EMPLOYEE_MASTER: ['ADMIN', 'HR'],
};

const ACCESS_BY_USER_ROLE: Record<'ADMIN' | 'HR', UserRoleAppAccess[]> = {
  ADMIN: [
    { appCode: 'EMAIL_PORTAL', role: 'ADMIN', isDefault: true },
    { appCode: 'EMPLOYEE_MASTER', role: 'ADMIN', isDefault: false },
  ],
  HR: [{ appCode: 'EMPLOYEE_MASTER', role: 'HR', isDefault: true }],
};

export function isRoleAllowedForApp(appCode: string, role: string): boolean {
  const allowed = APP_ROLES[appCode as AppCode];
  return allowed?.includes(role as AppRole) ?? false;
}

export function appAccessForUserRole(role: string): UserRoleAppAccess[] {
  return role === 'ADMIN' ? ACCESS_BY_USER_ROLE.ADMIN : ACCESS_BY_USER_ROLE.HR;
}
