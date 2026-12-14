export interface UserAppAccess {
  appCode: string;
  role: string;
  isDefault: boolean;
}

export interface Principal {
  kind: 'USER';
  id: number;
  name: string;
  email: string;
  role: string;
  permissions: string[];
  apps: UserAppAccess[];
}
