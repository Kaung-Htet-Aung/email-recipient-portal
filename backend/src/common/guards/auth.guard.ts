import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { Principal } from '../interfaces/principal';
import { permissionsForRole } from '../constants/permissions';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const principal = await this.resolvePrincipal(request);
    if (!principal) {
      throw new UnauthorizedException('Authentication required');
    }
    request.principal = principal;
    return true;
  }

  private async resolvePrincipal(request: {
    headers: Record<string, string | undefined>;
  }): Promise<Principal | null> {
    const authHeader = request.headers['authorization'];
    if (!authHeader?.startsWith('Bearer ')) {
      return null;
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      return null;
    }

    try {
      const payload = (await this.jwtService.verifyAsync(token, {})) as {
        sub?: number | string;
      };
      const user = await this.prisma.adminUser.findUnique({
        where: { id: Number(payload.sub) },
        include: { appAccess: true },
      });
      if (!user || user.status !== 'ACTIVE') {
        return null;
      }
      return {
        kind: 'USER',
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        permissions: permissionsForRole(user.role),
        apps: user.appAccess.map((access) => ({
          appCode: access.appCode,
          role: access.role,
          isDefault: access.isDefault,
        })),
      };
    } catch {
      return null;
    }
  }
}
