import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { Actor } from '../common/utils/audit-actor';
import { ACTIONS } from '../audit-log/actions';
import { AuditLogService } from '../audit-log/audit-log.service';
import {
  PagedResult,
  toPagedResult,
} from '../common/dto/pagination';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import {
  EmployeeDetailDto,
  EmployeeListItemDto,
  RefDto,
  SectionHeadRefDto,
} from './dto/employee.dto';

type EmployeeRow = {
  employeeCode: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  dateOfBirth: Date | null;
  startWorkingDate: Date | null;
  endWorkingDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
  department: { code: string; name: string };
  position: { code: string; name: string } | null;
  jobGrade: { code: string; name: string } | null;
  gender: { code: string; name: string } | null;
  employeeType: { code: string; name: string } | null;
  employeeCategory: { code: string; name: string } | null;
  officeLocation: { code: string; name: string } | null;
  area: { code: string; name: string } | null;
  sectionHead: {
    employeeCode: string;
    name: string;
    department: { code: string; name: string } | null;
  } | null;
};

const EMPLOYEE_INCLUDE = {
  department: { select: { code: true, name: true } },
  position: { select: { code: true, name: true } },
  jobGrade: { select: { code: true, name: true } },
  gender: { select: { code: true, name: true } },
  employeeType: { select: { code: true, name: true } },
  employeeCategory: { select: { code: true, name: true } },
  officeLocation: { select: { code: true, name: true } },
  area: { select: { code: true, name: true } },
  sectionHead: {
    select: {
      employeeCode: true,
      name: true,
      department: { select: { code: true, name: true } },
    },
  },
} as const;

type RefDelegate = {
  findUnique: (args: { where: { code: string } }) => Promise<{ id: number; code: string; status: string } | null>;
};

function ref(d: { code: string; name: string } | null): RefDto | null {
  return d ? { code: d.code, name: d.name } : null;
}

function sectionHeadRef(
  m: {
    employeeCode: string;
    name: string;
    department: { code: string; name: string } | null;
  } | null,
): SectionHeadRefDto | null {
  return m
    ? {
        employeeCode: m.employeeCode,
        name: m.name,
        department: ref(m.department),
      }
    : null;
}

function iso(d: Date | null): string | null {
  return d ? d.toISOString() : null;
}

// Employee types whose holders count as terminated (not active).
// Mirrors the seed import's isTerminatedType rule.
const TERMINATED_TYPE_CODES = ['RESIGN', 'TERMINATE'];

function toListItem(row: EmployeeRow): EmployeeListItemDto {
  return {
    employeeCode: row.employeeCode,
    name: row.name,
    email: row.email,
    department: ref(row.department) as RefDto,
    position: ref(row.position),
    jobGrade: ref(row.jobGrade),
    gender: ref(row.gender),
    employeeType: ref(row.employeeType),
    employeeCategory: ref(row.employeeCategory),
    officeLocation: ref(row.officeLocation),
    sectionHead: sectionHeadRef(row.sectionHead),
  };
}

function toDetail(row: EmployeeRow): EmployeeDetailDto {
  return {
    ...toListItem(row),
    phone: row.phone,
    address: row.address,
    dateOfBirth: iso(row.dateOfBirth),
    startWorkingDate: iso(row.startWorkingDate),
    endWorkingDate: iso(row.endWorkingDate),
    area: ref(row.area),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function snapshot(row: EmployeeRow): Record<string, unknown> {
  return {
    employeeCode: row.employeeCode,
    name: row.name,
    email: row.email,
    phone: row.phone,
    dateOfBirth: iso(row.dateOfBirth),
    startWorkingDate: iso(row.startWorkingDate),
    endWorkingDate: iso(row.endWorkingDate),
    department: row.department?.code ?? null,
    position: row.position?.code ?? null,
    jobGrade: row.jobGrade?.code ?? null,
    gender: row.gender?.code ?? null,
    employeeType: row.employeeType?.code ?? null,
    employeeCategory: row.employeeCategory?.code ?? null,
    officeLocation: row.officeLocation?.code ?? null,
    area: row.area?.code ?? null,
    sectionHead: row.sectionHead?.employeeCode ?? null,
  };
}

@Injectable()
export class EmployeesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLog: AuditLogService,
  ) {}

  private async resolveRef(
    delegate: RefDelegate,
    code: string | null | undefined,
    label: string,
  ): Promise<number | null | undefined> {
    if (code === undefined) {
      return undefined;
    }
    if (code === null) {
      return null;
    }
    const row = await delegate.findUnique({ where: { code } });
    if (!row || row.status !== 'ACTIVE') {
      throw new NotFoundException(`${label} "${code}" not found or inactive`);
    }
    return row.id;
  }

  private async resolveSectionHead(
    code: string | null,
    selfCode?: string,
  ): Promise<number | null> {
    if (code === null) {
      return null;
    }
    if (selfCode && code === selfCode) {
      throw new BadRequestException('An employee cannot be their own section head');
    }
    const mgr = await this.prisma.employee.findUnique({
      where: { employeeCode: code },
      select: { id: true },
    });
    if (!mgr) {
      throw new NotFoundException(`Section head "${code}" not found`);
    }
    return mgr.id;
  }

  async list(query: {
    search?: string;
    department?: string;
    position?: string;
    jobGrade?: string;
    employeeType?: string;
    employeeCategory?: string;
    officeLocation?: string;
    gender?: string;
    activeOnly?: boolean;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    page?: number;
    pageSize?: number;
    all?: boolean;
    detail?: boolean;
  }): Promise<PagedResult<EmployeeListItemDto>> {
    const all = query.all === true;
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 20;
    const sortBy = query.sortBy ?? 'name';
    const sortOrder = query.sortOrder ?? 'asc';

    const where: Prisma.EmployeeWhereInput = {};
    if (query.search) {
      where.OR = [
        { employeeCode: { contains: query.search } },
        { name: { contains: query.search } },
        { email: { contains: query.search } },
      ];
    }
    if (query.department) {
      where.department = { code: query.department };
    }
    if (query.position) {
      where.position = { code: query.position };
    }
    if (query.jobGrade) {
      where.jobGrade = { code: query.jobGrade };
    }
    if (query.employeeType) {
      where.employeeType = { code: query.employeeType };
    }
    if (query.employeeCategory) {
      where.employeeCategory = { code: query.employeeCategory };
    }
    if (query.officeLocation) {
      where.officeLocation = { code: query.officeLocation };
    }
    if (query.gender) {
      where.gender = { code: query.gender };
    }
    if (query.activeOnly) {
      where.employeeType = { code: { notIn: TERMINATED_TYPE_CODES } };
    }

    const orderBy: Prisma.EmployeeOrderByWithRelationInput[] = [
      { [sortBy]: sortOrder } as Prisma.EmployeeOrderByWithRelationInput,
    ];

    const total = await this.prisma.employee.count({ where });
    const rows = await this.prisma.employee.findMany({
      where,
      include: EMPLOYEE_INCLUDE,
      orderBy,
      ...(all ? {} : { skip: (page - 1) * pageSize, take: pageSize }),
    });

    const data = (rows as unknown as EmployeeRow[]).map((r) =>
      query.detail === true ? toDetail(r) : toListItem(r),
    );
    return toPagedResult(data, total, all ? 1 : page, all ? total : pageSize);
  }

  async detail(employeeCode: string): Promise<EmployeeDetailDto> {
    const row = await this.findRow(employeeCode);
    return toDetail(row);
  }

  async findByEmail(email: string): Promise<EmployeeDetailDto> {
    const normalized = (email ?? '').trim();
    if (!normalized) {
      throw new NotFoundException('Employee email is required');
    }
    const row = await this.prisma.employee.findUnique({
      where: { email: normalized },
      include: EMPLOYEE_INCLUDE,
    });
    if (!row) {
      throw new NotFoundException(`Employee with email "${normalized}" not found`);
    }
    return toDetail(row as unknown as EmployeeRow);
  }

  private async findRow(employeeCode: string): Promise<EmployeeRow> {
    const row = await this.prisma.employee.findUnique({
      where: { employeeCode },
      include: EMPLOYEE_INCLUDE,
    });
    if (!row) {
      throw new NotFoundException(`Employee "${employeeCode}" not found`);
    }
    return row as unknown as EmployeeRow;
  }

  // An office location may only be set together with the area it belongs to.
  private async assertAreaForOffice(
    officeCode: string | null | undefined,
    areaCode: string | null | undefined,
  ): Promise<void> {
    if (!officeCode) {
      return;
    }
    if (!areaCode) {
      throw new BadRequestException('Area is required when office location is set');
    }
    const office = await this.prisma.officeLocation.findUnique({
      where: { code: officeCode },
      select: { area: true },
    });
    if (office && office.area !== areaCode) {
      throw new BadRequestException(
        `Office location "${officeCode}" does not belong to area "${areaCode}"`,
      );
    }
  }

  async create(dto: CreateEmployeeDto, actor: Actor): Promise<EmployeeDetailDto> {
    const departmentId = await this.resolveRef(
      this.prisma.department,
      dto.department,
      'Department',
    );
    const refs = await Promise.all([
      this.resolveRef(this.prisma.position, dto.position, 'Position'),
      this.resolveRef(this.prisma.jobGrade, dto.jobGrade, 'Job grade'),
      this.resolveRef(this.prisma.gender, dto.gender, 'Gender'),
      this.resolveRef(this.prisma.employeeType, dto.employeeType, 'Employee type'),
      this.resolveRef(this.prisma.employeeCategory, dto.employeeCategory, 'Employee category'),
      this.resolveRef(this.prisma.officeLocation, dto.officeLocation, 'Office location'),
      this.resolveRef(this.prisma.area, dto.area, 'Area'),
    ]);
    await this.assertAreaForOffice(dto.officeLocation, dto.area);
    const sectionHeadId = await this.resolveSectionHead(dto.sectionHead ?? null);

    try {
      const row = await this.prisma.employee.create({
        data: {
          employeeCode: dto.employeeCode,
          name: dto.name,
          email: dto.email ?? null,
          phone: dto.phone ?? null,
          address: dto.address ?? null,
          dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : null,
          startWorkingDate: dto.startWorkingDate ? new Date(dto.startWorkingDate) : null,
          endWorkingDate: dto.endWorkingDate ? new Date(dto.endWorkingDate) : null,
          departmentId: departmentId as number,
          positionId: refs[0],
          jobGradeId: refs[1],
          genderId: refs[2],
          employeeTypeId: refs[3],
          employeeCategoryId: refs[4],
          officeLocationId: refs[5],
          areaId: refs[6],
          sectionHeadId,
        },
        include: EMPLOYEE_INCLUDE,
      });
      const full = row as unknown as EmployeeRow;
      await this.auditLog.record({
        actor,
        action: ACTIONS.EMPLOYEE_CREATED,
        entityType: 'EMPLOYEE',
        entityKey: full.employeeCode,
        after: snapshot(full),
      });
      return toDetail(full);
    } catch (error) {
      this.mapUniqueError(error as { code?: string }, dto.employeeCode, dto.email);
    }
  }

  async update(
    employeeCode: string,
    dto: UpdateEmployeeDto,
    actor: Actor,
  ): Promise<EmployeeDetailDto> {
    const existing = await this.findRow(employeeCode);

    if (dto.email !== undefined && dto.email !== null && dto.email !== existing.email) {
      const duplicate = await this.prisma.employee.findUnique({
        where: { email: dto.email },
        select: { employeeCode: true },
      });
      if (duplicate) {
        throw new ConflictException(`Email "${dto.email}" belongs to employee ${duplicate.employeeCode}`);
      }
    }

    const data: Record<string, unknown> = {};
    if (dto.name !== undefined) {
      data.name = dto.name;
    }
    if (dto.phone !== undefined) {
      data.phone = dto.phone;
    }
    if (dto.address !== undefined) {
      data.address = dto.address;
    }
    if (dto.email !== undefined) {
      data.email = dto.email;
    }
    if (dto.dateOfBirth !== undefined) {
      data.dateOfBirth = dto.dateOfBirth === null ? null : new Date(dto.dateOfBirth);
    }
    if (dto.startWorkingDate !== undefined) {
      data.startWorkingDate = dto.startWorkingDate === null ? null : new Date(dto.startWorkingDate);
    }
    if (dto.endWorkingDate !== undefined) {
      data.endWorkingDate = dto.endWorkingDate === null ? null : new Date(dto.endWorkingDate);
    }
    if (dto.department !== undefined) {
      const id = await this.resolveRef(this.prisma.department, dto.department, 'Department');
      data.departmentId = id as number;
    }
    if (dto.position !== undefined) {
      data.positionId = await this.resolveRef(this.prisma.position, dto.position, 'Position');
    }
    if (dto.jobGrade !== undefined) {
      data.jobGradeId = await this.resolveRef(this.prisma.jobGrade, dto.jobGrade, 'Job grade');
    }
    if (dto.gender !== undefined) {
      data.genderId = await this.resolveRef(this.prisma.gender, dto.gender, 'Gender');
    }
    if (dto.employeeType !== undefined) {
      data.employeeTypeId = await this.resolveRef(
        this.prisma.employeeType,
        dto.employeeType,
        'Employee type',
      );
    }
    if (dto.employeeCategory !== undefined) {
      data.employeeCategoryId = await this.resolveRef(
        this.prisma.employeeCategory,
        dto.employeeCategory,
        'Employee category',
      );
    }
    if (dto.area !== undefined) {
      data.areaId = await this.resolveRef(this.prisma.area, dto.area, 'Area');
    }
    if (dto.officeLocation !== undefined) {
      data.officeLocationId = await this.resolveRef(
        this.prisma.officeLocation,
        dto.officeLocation,
        'Office location',
      );
    }
    if (dto.sectionHead !== undefined) {
      data.sectionHeadId = await this.resolveSectionHead(dto.sectionHead, employeeCode);
    }

    const effectiveOffice =
      dto.officeLocation !== undefined ? dto.officeLocation : existing.officeLocation?.code ?? null;
    const effectiveArea = dto.area !== undefined ? dto.area : existing.area?.code ?? null;
    await this.assertAreaForOffice(effectiveOffice, effectiveArea);

    const before = snapshot(existing);

    const row = await this.prisma.employee.update({
      where: { employeeCode },
      data,
      include: EMPLOYEE_INCLUDE,
    });
    const full = row as unknown as EmployeeRow;

    await this.auditLog.record({
      actor,
      action: ACTIONS.EMPLOYEE_UPDATED,
      entityType: 'EMPLOYEE',
      entityKey: full.employeeCode,
      before,
      after: snapshot(full),
    });
    return toDetail(full);
  }

  private mapUniqueError(
    error: { code?: string },
    employeeCode: string,
    email?: string,
  ): never {
    if (error.code === 'P2002') {
      throw new ConflictException(
        `Employee "${employeeCode}" already exists` +
          (email ? ` or email "${email}" is already in use` : ''),
      );
    }
    throw error;
  }
}