import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { appAccessForUserRole } from '../src/common/constants/app-access';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // --- Applications ---
  const apps = await Promise.all([
    prisma.application.upsert({
      where: { name: 'Medical Benefit Application' },
      update: {},
      create: {
        name: 'Medical Benefit Application',
        description: 'Handles medical benefit requests and claims',
      },
    }),
    prisma.application.upsert({
      where: { name: 'Human Resources Application' },
      update: {},
      create: {
        name: 'Human Resources Application',
        description: 'Handles HR processes and notifications',
      },
    }),
  ]);

  console.log(`Created applications: ${apps.map((a) => a.name).join(', ')}`);

  // --- Departments ---
  const departments = await Promise.all([
    prisma.department.upsert({
      where: { code: 'MEDICAL' },
      update: {},
      create: { code: 'MEDICAL', name: 'Medical Department' },
    }),
    prisma.department.upsert({
      where: { code: 'HR' },
      update: {},
      create: { code: 'HR', name: 'Human Resources' },
    }),
    prisma.department.upsert({
      where: { code: 'FINANCE' },
      update: {},
      create: { code: 'FINANCE', name: 'Finance' },
    }),
    prisma.department.upsert({
      where: { code: 'IT' },
      update: {},
      create: { code: 'IT', name: 'Information Technology' },
    }),
    prisma.department.upsert({
      where: { code: 'SALES' },
      update: {},
      create: { code: 'SALES', name: 'Sales' },
    }),
    prisma.department.upsert({
      where: { code: 'OPERATIONS' },
      update: {},
      create: { code: 'OPERATIONS', name: 'Operations' },
    }),
  ]);

  console.log(`Created departments: ${departments.map((d) => d.code).join(', ')}`);

  const medicalDept = await prisma.department.findUnique({ where: { code: 'MEDICAL' } });
  const hrDept = await prisma.department.findUnique({ where: { code: 'HR' } });
  const financeDept = await prisma.department.findUnique({ where: { code: 'FINANCE' } });

  // --- Recipients ---
  const recipientData = [
    { employeeCode: 'EMP001', name: 'Dr. Aung', email: 'doctor@company.com', departmentId: medicalDept?.id },
    { employeeCode: 'EMP002', name: 'Finance Manager', email: 'finance@company.com', departmentId: financeDept?.id },
    { employeeCode: 'EMP003', name: 'HR Manager', email: 'hr@company.com', departmentId: hrDept?.id },
    { employeeCode: 'EMP004', name: 'HOD', email: 'hod@company.com', departmentId: medicalDept?.id },
    { employeeCode: 'EMP005', name: 'Manager', email: 'manager@company.com', departmentId: undefined },
    { employeeCode: 'EMP006', name: 'Leave Approver', email: 'leave-approver@company.com', departmentId: hrDept?.id },
    { employeeCode: 'EMP007', name: 'Payroll Officer', email: 'payroll@company.com', departmentId: financeDept?.id },
    { employeeCode: 'EMP008', name: 'Audit Officer', email: 'audit@company.com', departmentId: financeDept?.id },
    { employeeCode: 'EMP009', name: 'IT Support', email: 'itsupport@company.com', departmentId: undefined },
  ];

  const recipients: any[] = [];
  for (const r of recipientData) {
    const existing = await prisma.emailRecipient.findUnique({ where: { email: r.email } });
    if (existing) {
      recipients.push(existing);
    } else {
      recipients.push(await prisma.emailRecipient.create({ data: r as any }));
    }
  }

  console.log(`Created recipients: ${recipients.length}`);

  // --- Email Lists ---
  const medicalApp = await prisma.application.findUnique({ where: { name: 'Medical Benefit Application' } });
  const hrApp = await prisma.application.findUnique({ where: { name: 'Human Resources Application' } });

  const listData = [
    {
      applicationId: medicalApp!.id,
      code: 'REQUEST_APPROVERS',
      description: 'Request approvers for this application',
    },
    {
      applicationId: medicalApp!.id,
      code: 'CLAIM_APPROVERS',
      description: 'Claim approvers for this application',
    },
    {
      applicationId: hrApp!.id,
      code: 'REQUEST_APPROVERS',
      description: 'Request approvers for this application',
    },
    {
      applicationId: hrApp!.id,
      code: 'CLAIM_APPROVERS',
      description: 'Claim approvers for this application',
    },
  ];

  const lists: any[] = [];
  for (const l of listData) {
    const existing = await prisma.emailList.findFirst({
      where: { applicationId: l.applicationId, code: l.code },
    });
    if (existing) {
      lists.push(existing);
    } else {
      lists.push(await prisma.emailList.create({ data: l }));
    }
  }

  console.log(`Created email lists: ${lists.length}`);

  // --- Default Admin User ---
  const adminEmail = 'admin@mis.com';
  const existingAdmin = await prisma.adminUser.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('Admin@123', 10);
    await prisma.adminUser.create({
      data: {
        email: adminEmail,
        name: 'Administrator',
        passwordHash: hashedPassword,
        role: 'ADMIN',
        appAccess: {
          create: appAccessForUserRole('ADMIN'),
        },
      },
    });
    console.log('Created default admin user: admin@mis.com / Admin@123');
  }

  console.log('Seeding complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });