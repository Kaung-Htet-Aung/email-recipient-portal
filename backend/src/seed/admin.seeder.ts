import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { appAccessForUserRole } from '../common/constants/app-access';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminSeederService implements OnModuleInit {
  private readonly logger = new Logger(AdminSeederService.name);

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    const email = process.env.ADMIN_EMAIL || 'admin@mis.com';
    const password = process.env.ADMIN_DEFAULT_PASSWORD || 'Admin@123';

    const existing = await this.prisma.adminUser.findUnique({
      where: { email },
      include: { appAccess: true },
    });

    if (!existing) {
      const passwordHash = await bcrypt.hash(password, 12);
      await this.prisma.adminUser.create({
        data: {
          email,
          name: 'Portal Administrator',
          passwordHash,
          role: 'ADMIN',
          appAccess: {
            create: appAccessForUserRole('ADMIN'),
          },
        },
      });
      this.logger.log(`Default admin user created: ${email}`);
      return;
    }

    if (existing.appAccess.length === 0) {
      await this.prisma.userAppAccess.createMany({
        data: appAccessForUserRole(existing.role).map((access) => ({
          ...access,
          userId: existing.id,
        })),
      });
      this.logger.log(`Default app access granted to: ${email}`);
    }
  }
}
