import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ApplicationsModule } from './applications/applications.module';
import { DepartmentsModule } from './departments/departments.module';
import { RecipientsModule } from './recipients/recipients.module';
import { EmailListsModule } from './email-lists/email-lists.module';
import { AuditModule } from './audit/audit.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { EmployeesModule } from './employees/employees.module';
import { MastersModule } from './masters/masters.module';
import { UsersModule } from './users/users.module';
import { AuditLogModule } from './audit-log/audit-log.module';
import { AuthGuard } from './common/guards/auth.guard';
import { AppAccessGuard } from './common/guards/app-access.guard';
import { PermissionsGuard } from './common/guards/permissions.guard';
import { AdminSeederService } from './seed/admin.seeder';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 300 }]),
    PrismaModule,
    AuthModule,
    ApplicationsModule,
    DepartmentsModule,
    RecipientsModule,
    EmailListsModule,
    AuditModule,
    DashboardModule,
    EmployeesModule,
    MastersModule,
    UsersModule,
    AuditLogModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    AdminSeederService,
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: AppAccessGuard },
    { provide: APP_GUARD, useClass: PermissionsGuard },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
