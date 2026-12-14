export type Status = "ACTIVE" | "INACTIVE";
export type RecipientType = "TO" | "CC" | "BCC";
export type AdminRole = "ADMIN" | "HR";
export type AppCode = "EMAIL_PORTAL" | "EMPLOYEE_MASTER";
export type AppRole = "ADMIN" | "HR";

export interface UserAppAccess {
  appCode: AppCode;
  role: AppRole;
  isDefault: boolean;
}

export interface Application {
  id: string;
  name: string;
  description?: string | null;
  status: Status;
  createdAt: string;
  updatedAt: string;
  _count?: {
    emailLists: number;
  };
  emailLists?: EmailList[];
}

export interface Department {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  status: Status;
  createdAt: string;
  updatedAt: string;
  _count?: {
    recipients: number;
  };
  recipients?: EmailRecipient[];
}

export interface EmailRecipient {
  id: string;
  employeeCode: string;
  name: string;
  email: string;
  departmentId?: string | null;
  department?: Department | null;
  status: Status;
  createdAt: string;
  updatedAt: string;
}

export interface EmailListRecipient {
  id: string;
  emailListId: string;
  recipientId: string;
  recipient: EmailRecipient;
  recipientType: RecipientType;
  role?: string | null;
  priority: number;
  createdAt: string;
  updatedAt: string;
}

export interface EmailList {
  id: string;
  applicationId: string;
  application?: Application;
  code: string;
  description?: string | null;
  status: Status;
  createdAt: string;
  updatedAt: string;
  recipients?: EmailListRecipient[];
  _count?: {
    recipients: number;
  };
}

export interface AuditLog {
  id: string;
  userId?: number | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  oldValue?: unknown;
  newValue?: unknown;
  ipAddress?: string | null;
  createdAt: string;
}

export interface AdminUser {
  id: number;
  email: string;
  name: string;
  role: AdminRole;
  status: Status;
  apps: UserAppAccess[];
  defaultApp: AppCode | null;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: AdminUser;
  expiresIn: number;
}

export interface DashboardStats {
  counts: {
    applications: number;
    emailLists: number;
    recipients: number;
    departments: number;
    activeLists: number;
    inactiveLists: number;
    activeRecipients: number;
    inactiveRecipients: number;
  };
  recentAuditLogs: AuditLog[];
  recentLists: EmailList[];
  recentRecipients: EmailRecipient[];
}

export interface Paginated {
  total: number;
  page: number;
  limit: number;
}

export interface RecipientsResponse extends Paginated {
  recipients: EmailRecipient[];
}

export interface AuditLogsResponse extends Paginated {
  logs: AuditLog[];
}
