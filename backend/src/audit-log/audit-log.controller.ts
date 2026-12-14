import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { Controller, Get, Query } from '@nestjs/common';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import { Permissions } from '../common/decorators/permissions.decorator';
import { RequireApp } from '../common/decorators/require-app.decorator';
import { PERMISSIONS } from '../common/constants/permissions';
import {
  PagedResult,
  PaginationQueryDto,
  toPagedResult,
} from '../common/dto/pagination';
import { AuditLogService } from './audit-log.service';
import { PrismaService } from '../prisma/prisma.service';

class QueryAuditLogDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(50)
  entityType?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  entityKey?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  action?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  actorName?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(24 * 60)
  hours?: number;
}

export interface AuditLogDto {
  id: number;
  actorType: string;
  actorName: string;
  action: string;
  entityType: string;
  entityKey: string;
  beforeData: Record<string, unknown> | null;
  afterData: Record<string, unknown> | null;
  createdAt: Date;
}

function parseJson(value: string | null): Record<string, unknown> | null {
  if (!value) {
    return null;
  }
  try {
    return JSON.parse(value) as Record<string, unknown>;
  } catch {
    return null;
  }
}

@ApiTags('audit-logs')
@RequireApp('EMPLOYEE_MASTER')
@Controller('hr/audit-logs')
export class AuditLogController {
  constructor(
    private readonly auditLogService: AuditLogService,
    private readonly prisma: PrismaService,
  ) {}

  @Get()
  @Permissions(PERMISSIONS.AUDIT_READ)
  @ApiQuery({ name: 'entityType', required: false })
  @ApiQuery({ name: 'entityKey', required: false })
  @ApiQuery({ name: 'action', required: false })
  @ApiQuery({ name: 'actorName', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'pageSize', required: false })
  async list(@Query() query: QueryAuditLogDto): Promise<PagedResult<AuditLogDto>> {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 20;

    const where: Prisma.AuditLogWhereInput = {};
    if (query.entityType) {
      where.entityType = query.entityType;
    }
    if (query.entityKey) {
      where.entityKey = query.entityKey;
    }
    if (query.action) {
      where.action = query.action;
    }
    if (query.actorName) {
      where.actorName = { contains: query.actorName };
    }
    if (query.hours) {
      const since = new Date(Date.now() - query.hours * 60 * 60 * 1000);
      where.createdAt = { gte: since };
    }

    const [rows, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    const data: AuditLogDto[] = rows.map((row) => ({
      id: row.id,
      actorType: row.actorType,
      actorName: row.actorName,
      action: row.action,
      entityType: row.entityType,
      entityKey: row.entityKey,
      beforeData: parseJson(row.beforeData),
      afterData: parseJson(row.afterData),
      createdAt: row.createdAt,
    }));

    return toPagedResult(data, total, page, pageSize);
  }
}