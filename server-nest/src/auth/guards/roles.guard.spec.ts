jest.mock('@nestjs/jwt', () => ({
  JwtService: jest.fn(),
}));

import { ExecutionContext, HttpException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { RolesGuard } from './roles.guard';

describe('RolesGuard', () => {
  let guard: RolesGuard;
  let reflector: { getAllAndOverride: jest.Mock };
  let jwtService: { verifyAsync: jest.Mock };
  let configService: { get: jest.Mock };

  beforeEach(() => {
    reflector = { getAllAndOverride: jest.fn() };
    jwtService = { verifyAsync: jest.fn() };
    configService = { get: jest.fn().mockReturnValue('test-secret') };

    guard = new RolesGuard(
      reflector as unknown as Reflector,
      jwtService as unknown as JwtService,
      configService as unknown as ConfigService,
    );
  });

  const createMockContext = (userData?: { roles: string[] }, method = 'GET') =>
    ({
      getHandler: jest.fn(),
      getClass: jest.fn(),
      switchToHttp: () => ({
        getRequest: () => ({
          method,
          userData,
          headers: {},
        }),
      }),
    }) as unknown as ExecutionContext;

  it('should allow access when no roles metadata is set', async () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);
    const result = await guard.canActivate(createMockContext());
    expect(result).toBe(true);
  });

  it('should allow access when user has a required role', async () => {
    reflector.getAllAndOverride.mockReturnValue(['ADMIN', 'OWNER']);
    const result = await guard.canActivate(
      createMockContext({ roles: ['ADMIN'] }),
    );
    expect(result).toBe(true);
  });

  it('should throw 403 Forbidden when user lacks required role', async () => {
    reflector.getAllAndOverride.mockReturnValue(['OWNER']);
    await expect(
      guard.canActivate(createMockContext({ roles: ['USER'] })),
    ).rejects.toThrow(HttpException);
  });
});
