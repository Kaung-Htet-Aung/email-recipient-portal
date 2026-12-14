import { SetMetadata } from '@nestjs/common';

export const REQUIRE_APP_KEY = 'require_app';

export const RequireApp = (appCode: string) => SetMetadata(REQUIRE_APP_KEY, appCode);
