jest.mock('@nestjs/jwt', () => ({
  JwtService: jest.fn(),
}));

import { HttpException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { FilesService } from '../files/files.service';
import { Role } from '../users/schemas/role.schema';
import { User } from '../users/schemas/user.schema';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let userModel: { findOne: jest.Mock };
  let filesService: { removeFileIfExists: jest.Mock; normalizePath: jest.Mock };
  let jwtService: { sign: jest.Mock };

  beforeEach(async () => {
    userModel = { findOne: jest.fn() };
    filesService = {
      removeFileIfExists: jest.fn(),
      normalizePath: jest.fn(),
    };
    jwtService = { sign: jest.fn().mockReturnValue('mock-jwt-token') };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getModelToken(User.name), useValue: userModel },
        { provide: getModelToken(Role.name), useValue: { findOne: jest.fn() } },
        { provide: JwtService, useValue: jwtService },
        {
          provide: ConfigService,
          useValue: { get: jest.fn().mockReturnValue('secret') },
        },
        { provide: FilesService, useValue: filesService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should throw 403 when login user is not found', async () => {
    userModel.findOne.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    await expect(
      service.login({ email: 'missing@test.com', password: '1234' }),
    ).rejects.toThrow(HttpException);
  });

  it('should return token and user info without password on valid login', async () => {
    userModel.findOne.mockReturnValue({
      exec: jest.fn().mockResolvedValue({
        id: 'u1',
        username: 'gamer',
        email: 'gamer@test.com',
        password: 'hashed-password',
        roles: ['USER'],
      }),
    });
    jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);

    const result = await service.login({
      email: 'gamer@test.com',
      password: 'password123',
    });

    expect(result).toEqual({
      userId: 'u1',
      username: 'gamer',
      email: 'gamer@test.com',
      token: 'mock-jwt-token',
      role: 'USER',
    });
    expect(result).not.toHaveProperty('password');
  });

  it('should throw 409 and remove uploaded file when signup email already exists', async () => {
    userModel.findOne.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ id: 'existing' }),
    });

    const mockFile = { path: 'uploads/images/avatar.png' } as Express.Multer.File;

    await expect(
      service.signup(
        { username: 'gamer', email: 'taken@test.com', password: 'password' },
        mockFile,
      ),
    ).rejects.toThrow(HttpException);

    expect(filesService.removeFileIfExists).toHaveBeenCalledWith(
      'uploads/images/avatar.png',
    );
  });
});
