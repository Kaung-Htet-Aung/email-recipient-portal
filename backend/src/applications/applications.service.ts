import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';

@Injectable()
export class ApplicationsService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async findAll() {
    return this.prisma.application.findMany({
      include: {
        _count: { select: { emailLists: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const app = await this.prisma.application.findUnique({
      where: { id },
      include: {
        emailLists: {
          include: {
            _count: { select: { recipients: true } },
          },
        },
        _count: { select: { emailLists: true } },
      },
    });

    if (!app) throw new NotFoundException('Application not found');
    return app;
  }

  async create(dto: CreateApplicationDto, userId?: number) {
    const existing = await this.prisma.application.findUnique({
      where: { name: dto.name },
    });

    if (existing) {
      throw new ConflictException(
        `Application with name ${dto.name} already exists`,
      );
    }

    const application = await this.prisma.application.create({
      data: { ...dto },
    });

    await this.auditService.record({
      userId,
      action: 'CREATE_APPLICATION',
      entityType: 'Application',
      entityId: application.id,
      newValue: {
        name: application.name,
        description: application.description,
      },
    });

    return application;
  }

  async update(id: string, dto: UpdateApplicationDto, userId?: number) {
    const app = await this.prisma.application.findUnique({ where: { id } });
    if (!app) throw new NotFoundException('Application not found');

    if (dto.name && dto.name !== app.name) {
      const existing = await this.prisma.application.findUnique({
        where: { name: dto.name },
      });
      if (existing) {
        throw new ConflictException(
          `Application with name ${dto.name} already exists`,
        );
      }
    }

    const updated = await this.prisma.application.update({
      where: { id },
      data: { ...dto },
    });

    await this.auditService.record({
      userId,
      action: 'UPDATE_APPLICATION',
      entityType: 'Application',
      entityId: id,
      oldValue: {
        name: app.name,
        description: app.description,
        status: app.status,
      },
      newValue: {
        name: updated.name,
        description: updated.description,
        status: updated.status,
      },
    });

    return updated;
  }

  async toggleStatus(id: string, userId?: number) {
    const app = await this.prisma.application.findUnique({ where: { id } });
    if (!app) throw new NotFoundException('Application not found');

    const updated = await this.prisma.application.update({
      where: { id },
      data: {
        status: app.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
      },
    });

    await this.auditService.record({
      userId,
      action: 'TOGGLE_APPLICATION_STATUS',
      entityType: 'Application',
      entityId: id,
      oldValue: { status: app.status },
      newValue: { status: updated.status },
    });

    return updated;
  }
}
