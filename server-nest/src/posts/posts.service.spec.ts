import { HttpException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { Comment } from '../comments/schemas/comment.schema';
import { FilesService } from '../files/files.service';
import { User } from '../users/schemas/user.schema';
import { PostsService } from './posts.service';
import { Post } from './schemas/post.schema';
import { POST_SEARCH_STRATEGY } from './strategies/post-search.strategy';

describe('PostsService', () => {
  let service: PostsService;
  let searchStrategy: { search: jest.Mock };
  let postModel: { findById: jest.Mock };
  let userModel: { findById: jest.Mock };
  let filesService: { removeFileIfExists: jest.Mock };

  beforeEach(async () => {
    searchStrategy = { search: jest.fn() };
    postModel = {
      findById: jest.fn(),
    };
    userModel = {
      findById: jest.fn(),
    };
    filesService = { removeFileIfExists: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PostsService,
        { provide: getModelToken(Post.name), useValue: postModel },
        { provide: getModelToken(User.name), useValue: userModel },
        { provide: getModelToken(Comment.name), useValue: {} },
        { provide: FilesService, useValue: filesService },
        { provide: POST_SEARCH_STRATEGY, useValue: searchStrategy },
      ],
    }).compile();

    service = module.get<PostsService>(PostsService);
  });

  it('should return empty string when searchQuery is empty', async () => {
    const result = await service.searchPosts('');
    expect(result).toBe('');
    expect(searchStrategy.search).not.toHaveBeenCalled();
  });

  it('should delegate search to injected PostSearchStrategy', async () => {
    const mockPosts = [{ _id: '1', title: 'Witcher 4 News' }];
    searchStrategy.search.mockResolvedValue(mockPosts);

    const result = await service.searchPosts('Witcher');
    expect(searchStrategy.search).toHaveBeenCalledWith('Witcher');
    expect(result).toEqual(mockPosts);
  });

  it('should return "Нічого не знайдено" when no posts match long query', async () => {
    searchStrategy.search.mockResolvedValue([]);

    const result = await service.searchPosts('NonExistentGame');
    expect(result).toBe('Нічого не знайдено');
  });

  it('should throw 404 when post is not found by id', async () => {
    postModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    await expect(service.getPostById('nonexistent-id')).rejects.toThrow(
      HttpException,
    );
  });

  it('should throw 404 and cleanup file when createPost user is not found', async () => {
    userModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    const mockFile = { path: 'uploads/images/p.png' } as Express.Multer.File;

    await expect(
      service.createPost(
        'missing-user',
        { title: 'T', rubric: 'Новини', description: 'D', content: 'C' },
        mockFile,
      ),
    ).rejects.toThrow(HttpException);

    expect(filesService.removeFileIfExists).toHaveBeenCalledWith(
      'uploads/images/p.png',
    );
  });

  it('should throw 403 and cleanup file when updatePost is called by non-creator', async () => {
    postModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue({
        creator: { toString: () => 'author-1' },
      }),
    });

    const mockFile = { path: 'uploads/images/u.png' } as Express.Multer.File;

    await expect(
      service.updatePost(
        'post-1',
        'other-user',
        { title: 'T', rubric: 'Новини', description: 'D', content: 'C' },
        mockFile,
      ),
    ).rejects.toThrow(HttpException);

    expect(filesService.removeFileIfExists).toHaveBeenCalledWith(
      'uploads/images/u.png',
    );
  });
});
