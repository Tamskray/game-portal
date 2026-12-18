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

  beforeEach(async () => {
    searchStrategy = { search: jest.fn() };
    postModel = {
      findById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PostsService,
        { provide: getModelToken(Post.name), useValue: postModel },
        { provide: getModelToken(User.name), useValue: {} },
        { provide: getModelToken(Comment.name), useValue: {} },
        { provide: FilesService, useValue: { removeFileIfExists: jest.fn() } },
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
});
