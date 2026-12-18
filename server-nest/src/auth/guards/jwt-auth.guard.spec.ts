import { ExecutionContext, HttpException } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;

  beforeEach(() => {
    guard = new JwtAuthGuard();
  });

  it('should allow OPTIONS requests immediately', () => {
    const context = {
      switchToHttp: () => ({
        getRequest: () => ({ method: 'OPTIONS' }),
      }),
    } as unknown as ExecutionContext;

    expect(guard.canActivate(context)).toBe(true);
  });

  it('should attach userData to request when handleRequest receives valid user', () => {
    const req: any = {};
    const context = {
      switchToHttp: () => ({
        getRequest: () => req,
      }),
    } as unknown as ExecutionContext;

    const user = { userId: 'u1', email: 'a@b.com', roles: ['USER'] };
    const result = guard.handleRequest(null, user, null, context);

    expect(result).toEqual(user);
    expect(req.userData).toEqual(user);
  });

  it('should throw 403 Forbidden when user is missing', () => {
    const context = {
      switchToHttp: () => ({
        getRequest: () => ({}),
      }),
    } as unknown as ExecutionContext;

    expect(() => guard.handleRequest(null, null, null, context)).toThrow(
      HttpException,
    );
  });
});
