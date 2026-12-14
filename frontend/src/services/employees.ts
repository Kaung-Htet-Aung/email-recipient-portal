import { api } from "@/lib/api-client";

export interface EmployeeRef {
  code: string;
  name: string;
}

export interface EmployeeOption {
  employeeCode: string;
  name: string;
  email: string | null;
  department: EmployeeRef | null;
  position: EmployeeRef | null;
  employeeType: EmployeeRef | null;
  employeeCategory: EmployeeRef | null;
}

interface EmployeesResponse {
  data: EmployeeOption[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export async function fetchEmployees(): Promise<EmployeeOption[]> {
  const body = await api.get<EmployeesResponse>(
    "/employees?all=true&activeOnly=true",
  );
  return Array.isArray(body?.data) ? body.data : [];
}

export const employeesService = {
  list: fetchEmployees,
};
