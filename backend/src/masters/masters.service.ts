import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Actor } from '../common/utils/audit-actor';
import { AuditLogService } from '../audit-log/audit-log.service';
import { CreateMasterDto } from './dto/create-master.dto';
import { UpdateMasterDto } from './dto/update-master.dto';
import { MasterDto } from './dto/master.dto';

export type MasterResource =
  | 'department'
  | 'position'
  | 'jobGrade'
  | 'employeeType'
  | 'employeeCategory'
  | 'officeLocation'
  | 'area'
  | 'gender';

const DELEGATE_NAMES: Record<MasterResource, string> = {
  department: 'department',
  position: 'position',
  jobGrade: 'jobGrade',
  employeeType: 'employeeType',
  employeeCategory: 'employeeCategory',
  officeLocation: 'officeLocation',
  area: 'area',
  gender: 'gender',
};

type MasterRow = {
  code: string;
  name: string;
  status: string;
  level: number | null;
  address: string | null;
  area: string | null;
  createdAt: Date;
  updatedAt: Date;
};

type CrudDelegate = {
  findMany(args: { orderBy: unknown }): Promise<MasterRow[]>;
  findUnique(args: { where: { code: string } }): Promise<MasterRow | null>;
  create(args: { data: Record<string, unknown> }): Promise<MasterRow>;
  update(args: { where: { code: string }; data: Record<string, unknown> }): Promise<MasterRow>;
};

function toDto(row: MasterRow): MasterDto {
  return {
    code: row.code,
    name: row.name,
    status: row.status,
    level: row.level,
    address: row.address,
    area: row.area ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function generatedCodeFromName(name: string): string {
  const words = name
    .replace(/\s+/g, ' ')
    .trim()
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean);
  if (words.length > 1) {
    return words
      .map((w) => w.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 30);
  }
  return (words[0] ?? 'M').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 30) || 'M';
}

@Injectable()
export class MastersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLog: AuditLogService,
  ) {}

  private delegate(resource: MasterResource): CrudDelegate {
    return (this.prisma as unknown as Record<string, CrudDelegate>)[DELEGATE_NAMES[resource]];
  }

  // Office locations carry an area code; empty clears the reference.
  private async resolveAreaCode(
    code: string | null | undefined,
  ): Promise<string | null | undefined> {
    if (code === undefined) {
      return undefined;
    }
    if (code === null || code === '') {
      return null;
    }
    const areaRow = await this.delegate('area').findUnique({ where: { code } });
    if (!areaRow || areaRow.status !== 'ACTIVE') {
      throw new NotFoundException(`Area "${code}" not found or inactive`);
    }
    return areaRow.code;
  }

  async list(resource: MasterResource): Promise<MasterDto[]> {
    const rows = await this.delegate(resource).findMany({ orderBy: { name: 'asc' } });
    return rows.map(toDto);
  }

  async create(
    resource: MasterResource,
    dto: CreateMasterDto,
    actor: Actor,
    action: string,
  ): Promise<MasterDto> {
    const delegate = this.delegate(resource);

    let code = dto.code?.trim() ?? '';
    if (!code) {
      const existingCodes = new Set(
        (await delegate.findMany({ orderBy: { name: 'asc' } })).map((r) => r.code),
      );
      const base = generatedCodeFromName(dto.name);
      code = base;
      let n = 2;
      while (existingCodes.has(code)) {
        code = `${base}-${n}`;
        n += 1;
      }
    }

    const existing = await delegate.findUnique({ where: { code } });
    if (existing) {
      throw new ConflictException(`Master record "${code}" already exists`);
    }

    const data: Record<string, unknown> = {
      code,
      name: dto.name,
      status: dto.status ?? 'ACTIVE',
    };
    if (resource === 'jobGrade' && dto.level !== undefined) {
      data.level = dto.level;
    }
    if (resource === 'officeLocation' && dto.address !== undefined) {
      data.address = dto.address;
    }
    if (resource === 'officeLocation') {
      if (!dto.area?.trim()) {
        throw new BadRequestException('Area is required for office locations');
      }
      data.area = await this.resolveAreaCode(dto.area);
    }

    const row = await delegate.create({ data });
    await this.auditLog.record({
      actor,
      action,
      entityType: resource.toUpperCase(),
      entityKey: row.code,
      after: { code: row.code, name: row.name, status: row.status },
    });
    return toDto(row);
  }

  async update(
    resource: MasterResource,
    code: string,
    dto: UpdateMasterDto,
    actor: Actor,
    action: string,
  ): Promise<MasterDto> {
    const delegate = this.delegate(resource);
    const existing = await delegate.findUnique({ where: { code } });
    if (!existing) {
      throw new NotFoundException(`Master record "${code}" not found`);
    }

    const data: Record<string, unknown> = {};
    if (dto.name !== undefined) {
      data.name = dto.name;
    }
    if (dto.status !== undefined) {
      data.status = dto.status;
    }
    if (resource === 'jobGrade' && dto.level !== undefined) {
      data.level = dto.level;
    }
    if (resource === 'officeLocation' && dto.address !== undefined) {
      data.address = dto.address;
    }
    if (resource === 'officeLocation' && dto.area !== undefined) {
      if (!dto.area?.trim()) {
        throw new BadRequestException('Area is required for office locations');
      }
      data.area = await this.resolveAreaCode(dto.area);
    }

    const row = await delegate.update({ where: { code }, data });
    await this.auditLog.record({
      actor,
      action,
      entityType: resource.toUpperCase(),
      entityKey: row.code,
      before: { code: existing.code, name: existing.name, status: existing.status },
      after: { code: row.code, name: row.name, status: row.status },
    });
    return toDto(row);
  }
}