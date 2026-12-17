import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { JwtPayload } from './jwt-auth.guard';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const req = context.switchToHttp().getRequest();
    if (req.method === 'OPTIONS') {
      return true;
    }

    let userRoles: string[] | undefined = req.userData?.roles;

    if (!userRoles) {
      const authHeader: string | undefined = req.headers?.authorization;
      const token = authHeader?.split(' ')[1];

      if (!token) {
        throw new HttpException(
          { message: 'User is not authorized' },
          HttpStatus.FORBIDDEN,
        );
      }

      try {
        const decoded = await this.jwtService.verifyAsync<JwtPayload>(token, {
          secret: this.configService.get<string>('JWT_KEY'),
        });
        req.userData = decoded;
        userRoles = decoded.roles || [];
      } catch {
        throw new HttpException(
          { message: 'User is not authorized' },
          HttpStatus.FORBIDDEN,
        );
      }
    }

    const hasRole = userRoles.some((role) => requiredRoles.includes(role));
    if (!hasRole) {
      throw new HttpException(
        { message: "You don't have access" },
        HttpStatus.FORBIDDEN,
      );
    }

    return true;
  }
}
