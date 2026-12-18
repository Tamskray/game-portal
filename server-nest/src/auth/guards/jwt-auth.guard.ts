import {
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { AuthGuard as PassportAuthGuard } from '@nestjs/passport';

export interface JwtPayload {
  userId: string;
  email: string;
  roles: string[];
}

@Injectable()
export class JwtAuthGuard extends PassportAuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    if (req.method === 'OPTIONS') {
      return true;
    }
    return super.canActivate(context);
  }

  handleRequest<TUser = JwtPayload>(
    err: any,
    user: TUser,
    _info: any,
    context: ExecutionContext,
  ): TUser {
    if (err || !user) {
      throw new HttpException(
        { message: 'User is not authorized' },
        HttpStatus.FORBIDDEN,
      );
    }

    const req = context.switchToHttp().getRequest();
    req.userData = user;
    return user;
  }
}
