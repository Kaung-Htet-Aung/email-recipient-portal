"use client";

import { createContext, useContext, useState } from "react";

type EmployeesFilterState = {
  page: number;
  setPage: (v: number | ((p: number) => number)) => void;
  pageSize: number;
  setPageSize: (v: number) => void;
  department: string;
  setDepartment: (v: string) => void;
  employeeType: string;
  setEmployeeType: (v: string) => void;
  sortBy: string;
  setSortBy: (v: string) => void;
  sortOrder: "asc" | "desc";
  setSortOrder: (v: "asc" | "desc") => void;
  search: string;
  setSearch: (v: string) => void;
};

const EmployeesFilterContext = createContext<EmployeesFilterState | null>(null);

export function EmployeesFilterProvider({ children }: { children: React.ReactNode }) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [department, setDepartment] = useState("");
  const [employeeType, setEmployeeType] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [search, setSearch] = useState("");

  return (
    <EmployeesFilterContext.Provider
      value={{
        page,
        setPage,
        pageSize,
        setPageSize,
        department,
        setDepartment,
        employeeType,
        setEmployeeType,
        sortBy,
        setSortBy,
        sortOrder,
        setSortOrder,
        search,
        setSearch,
      }}
    >
      {children}
    </EmployeesFilterContext.Provider>
  );
}

export function useEmployeesFilter(): EmployeesFilterState {
  const ctx = useContext(EmployeesFilterContext);
  if (!ctx) {
    throw new Error("useEmployeesFilter must be used within EmployeesFilterProvider");
  }
  return ctx;
}
