import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { sha256Hex, generateToken } from '../common/crypto/hash';
import { durationToMs, isAfterNow } from '../common/utils/time';
import { LoginDto } from './dto/login.dto';

export interface UserAppAccessSummary {
  appCode: string;
  role: string;
  isDefault: boolean;
}

export interface AuthUserSummary {
  id: number;
  email: string;
  name: string;
  role: string;
  status: string;
  apps: UserAppAccessSummary[];
  defaultApp: string | null;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  user: AuthUserSummary;
  expiresIn: number;
}

type UserWithAccess = {
  id: number;
  email: string;
  name: string;
  role: string;
  status: string;
  appAccess: { appCode: string; role: string; isDefault: boolean }[];
};

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  private refreshTtlMs(): number {
    const ms = durationToMs(process.env.JWT_REFRESH_TTL ?? '7d');
    return ms > 0 ? ms : 7 * 24 * 60 * 60 * 1000;
  }

  private accessTtlMs(): number {
    const ms = durationToMs(process.env.JWT_ACCESS_TTL ?? '30m');
    return ms > 0 ? ms : 30 * 60 * 1000;
  }

  private userSummary(user: UserWithAccess): AuthUserSummary {
    const apps = user.appAccess.map((access) => ({
      appCode: access.appCode,
      role: access.role,
      isDefault: access.isDefault,
    }));
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      status: user.status,
      apps,
      defaultApp: apps.find((app) => app.isDefault)?.appCode ?? apps[0]?.appCode ?? null,
    };
  }

  private async issueTokenPair(user: UserWithAccess): Promise<TokenPair> {
    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    const refreshToken = generateToken();
    const refreshHash = sha256Hex(refreshToken);
    const expiresAt = new Date(Date.now() + this.refreshTtlMs());

    await this.prisma.refreshToken.create({
      data: { userId: user.id, tokenHash: refreshHash, expiresAt },
    });

    return {
      accessToken,
      refreshToken,
      user: this.userSummary(user),
      expiresIn: this.accessTtlMs(),
    };
  }

  async login(dto: LoginDto): Promise<TokenPair> {
    const user = await this.prisma.adminUser.findUnique({
      where: { email: dto.email },
      include: { appAccess: true },
    });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid || user.status !== 'ACTIVE') {
      throw new UnauthorizedException('Invalid credentials');
    }
    if (user.appAccess.length === 0) {
      throw new UnauthorizedException('No application access assigned');
    }
    return this.issueTokenPair(user);
  }

  async refresh(refreshToken: string): Promise<TokenPair> {
    const hash = sha256Hex(refreshToken);
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: hash },
      include: { user: { include: { appAccess: true } } },
    });
    if (
      !stored ||
      stored.revoked ||
      !isAfterNow(stored.expiresAt) ||
      stored.user.status !== 'ACTIVE' ||
      stored.user.appAccess.length === 0
    ) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revoked: true },
    });
    return this.issueTokenPair(stored.user);
  }

  async logout(refreshToken: string): Promise<void> {
    const hash = sha256Hex(refreshToken);
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash: hash, revoked: false },
      data: { revoked: true },
    });
  }
}
