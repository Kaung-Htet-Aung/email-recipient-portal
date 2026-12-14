import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Principal } from '../interfaces/principal';

export const PrincipalUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): Principal => {
    const request = ctx.switchToHttp().getRequest();
    return request.principal as Principal;
  },
);