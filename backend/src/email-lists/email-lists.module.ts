import { Module } from '@nestjs/common';
import { EmailListsService } from './email-lists.service';
import { EmailListsController } from './email-lists.controller';
import { AuditService } from '../audit/audit.service';

@Module({
  controllers: [EmailListsController],
  providers: [EmailListsService, AuditService],
  exports: [EmailListsService],
})
export class EmailListsModule {}