import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getInfo() {
    return {
      name: 'Document Management System API',
      description:
        'Email Recipient Portal and Employee Master with unified authentication and per-user application access.',
      version: '1.0.0',
      docs: '/api/docs',
    };
  }

  getHealth() {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }
}