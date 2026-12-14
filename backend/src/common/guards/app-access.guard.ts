import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { isRoleAllowedForApp } from '../constants/app-access';
import { REQUIRE_APP_KEY } from '../decorators/require-app.decorator';
import { Principal } from '../interfaces/principal';

@Injectable()
export class AppAccessGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<string>(REQUIRE_APP_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const principal = request.principal as Principal | undefined;
    if (!principal) {
      throw new ForbiddenException('Authentication required');
    }

    const access = principal.apps.find((app) => app.appCode === required);
    if (!access || !isRoleAllowedForApp(access.appCode, access.role)) {
      throw new ForbiddenException(`Access to ${required} is not allowed`);
    }

    return true;
  }
}
