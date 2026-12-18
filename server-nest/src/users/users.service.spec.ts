import { HttpException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { Comment } from '../comments/schemas/comment.schema';
import { FilesService } from '../files/files.service';
import { Post } from '../posts/schemas/post.schema';
import { User } from './schemas/user.schema';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;
  let userModel: { findById: jest.Mock };

  beforeEach(async () => {
    userModel = { findById: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getModelToken(User.name), useValue: userModel },
        { provide: getModelToken(Comment.name), useValue: {} },
        { provide: getModelToken(Post.name), useValue: {} },
        { provide: FilesService, useValue: { removeFileIfExists: jest.fn() } },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should return user public data by id', async () => {
    userModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue({
        id: 'u1',
        username: 'author',
        posts: ['p1'],
        image: 'uploads/images/a.png',
      }),
    });

    const result = await service.getUserById('u1');
    expect(result).toEqual({
      userId: 'u1',
      username: 'author',
      posts: ['p1'],
      image: 'uploads/images/a.png',
    });
  });

  it('should throw 404 when user is not found', async () => {
    userModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    await expect(service.getUserById('missing')).rejects.toThrow(HttpException);
  });

  it('should update user role when user exists', async () => {
    const saveMock = jest.fn().mockResolvedValue(true);
    const mockUser = { roles: ['USER'], save: saveMock };

    userModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue(mockUser),
    });

    const result = await service.changeUserRole('u1', 'ADMIN');
    expect(mockUser.roles).toEqual(['ADMIN']);
    expect(saveMock).toHaveBeenCalled();
    expect(result).toEqual({ message: 'Role updated succesfully' });
  });
});
