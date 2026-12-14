import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { Actor } from '../common/utils/audit-actor';
import { ACTIONS } from '../audit-log/actions';
import { AuditLogService } from '../audit-log/audit-log.service';
import { appAccessForUserRole } from '../common/constants/app-access';
import { CreateAdminUserDto } from './dto/create-admin-user.dto';
import { UpdateAdminUserDto } from './dto/update-admin-user.dto';

export interface AdminUserDto {
  id: number;
  email: string;
  name: string;
  role: string;
  status: string;
  apps: { appCode: string; role: string; isDefault: boolean }[];
  defaultApp: string | null;
  createdAt: Date;
  updatedAt: Date;
}

type UserWithAccess = {
  id: number;
  email: string;
  name: string;
  role: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  appAccess: { appCode: string; role: string; isDefault: boolean }[];
};

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLog: AuditLogService,
  ) {}

  private roleAccess(role: string) {
    return appAccessForUserRole(role).map((access) => ({ ...access }));
  }

  private toDto(user: UserWithAccess): AdminUserDto {
    const apps = user.appAccess.map((access) => ({
      appCode: access.appCode,
      role: access.role,
      isDefault: access.isDefault,
    }));
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      status: user.status,
      apps,
      defaultApp: apps.find((app) => app.isDefault)?.appCode ?? apps[0]?.appCode ?? null,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  list(): Promise<AdminUserDto[]> {
    return this.prisma.adminUser
      .findMany({
        orderBy: { createdAt: 'asc' },
        include: { appAccess: true },
      })
      .then((users) => users.map((user) => this.toDto(user)));
  }

  async create(dto: CreateAdminUserDto, actor: Actor): Promise<AdminUserDto> {
    const existing = await this.prisma.adminUser.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException(`Admin user ${dto.email} already exists`);
    }
    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.prisma.adminUser.create({
      data: {
        email: dto.email,
        name: dto.name,
        role: dto.role,
        passwordHash,
        appAccess: { create: this.roleAccess(dto.role) },
      },
      include: { appAccess: true },
    });
    await this.auditLog.record({
      actor,
      action: ACTIONS.ADMIN_USER_CREATED,
      entityType: 'ADMIN_USER',
      entityKey: user.email,
      after: {
        email: user.email,
        name: user.name,
        role: user.role,
        apps: user.appAccess.map((app) => app.appCode),
      },
    });
    return this.toDto(user);
  }

  async update(
    id: number,
    dto: UpdateAdminUserDto,
    actor: Actor,
    actorUserId?: number,
  ): Promise<AdminUserDto> {
    const user = await this.prisma.adminUser.findUnique({
      where: { id },
      include: { appAccess: true },
    });
    if (!user) {
      throw new NotFoundException(`Admin user ${id} not found`);
    }
    if (dto.status === 'INACTIVE' && actorUserId === id) {
      throw new BadRequestException('You cannot deactivate your own account');
    }

    const nextRole = dto.role ?? user.role;
    const data: {
      role?: string;
      name?: string;
      status?: string;
      passwordHash?: string;
      appAccess?: {
        create: { appCode: string; role: string; isDefault: boolean }[];
      };
    } = {
      appAccess: { create: this.roleAccess(nextRole) },
    };
    if (dto.role !== undefined) {
      data.role = dto.role;
    }
    if (dto.name !== undefined) {
      data.name = dto.name;
    }
    if (dto.status !== undefined) {
      data.status = dto.status;
    }
    if (dto.password) {
      data.passwordHash = await bcrypt.hash(dto.password, 12);
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      await tx.userAppAccess.deleteMany({ where: { userId: id } });
      return tx.adminUser.update({
        where: { id },
        data,
        include: { appAccess: true },
      });
    });

    await this.auditLog.record({
      actor,
      action: ACTIONS.ADMIN_USER_UPDATED,
      entityType: 'ADMIN_USER',
      entityKey: updated.email,
      before: {
        role: user.role,
        name: user.name,
        status: user.status,
        apps: user.appAccess.map((app) => app.appCode),
      },
      after: {
        role: updated.role,
        name: updated.name,
        status: updated.status,
        apps: updated.appAccess.map((app) => app.appCode),
      },
    });
    return this.toDto(updated);
  }
}
