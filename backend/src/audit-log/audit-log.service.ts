import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Actor } from '../common/utils/audit-actor';

export interface AuditRecordInput {
  actor: Actor;
  action: string;
  entityType: string;
  entityKey: string;
  before?: object;
  after?: object;
}

@Injectable()
export class AuditLogService {
  constructor(private readonly prisma: PrismaService) {}

  async record(input: AuditRecordInput): Promise<void> {
    await this.prisma.auditLog.create({
      data: {
        actorType: input.actor.actorType,
        actorName: input.actor.actorName,
        action: input.action,
        entityType: input.entityType,
        entityKey: input.entityKey,
        beforeData: input.before ? JSON.stringify(input.before) : null,
        afterData: input.after ? JSON.stringify(input.after) : null,
      },
    });
  }
}