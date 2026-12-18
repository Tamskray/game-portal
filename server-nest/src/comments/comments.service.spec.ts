import { HttpException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { Post } from '../posts/schemas/post.schema';
import { User } from '../users/schemas/user.schema';
import { CommentsService } from './comments.service';
import { Comment } from './schemas/comment.schema';

describe('CommentsService', () => {
  let service: CommentsService;
  let commentModel: {
    find: jest.Mock;
    findOne: jest.Mock;
    countDocuments: jest.Mock;
  };

  beforeEach(async () => {
    commentModel = {
      find: jest.fn(),
      findOne: jest.fn(),
      countDocuments: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CommentsService,
        { provide: getModelToken(Comment.name), useValue: commentModel },
        { provide: getModelToken(Post.name), useValue: {} },
        { provide: getModelToken(User.name), useValue: {} },
      ],
    }).compile();

    service = module.get<CommentsService>(CommentsService);
  });

  it('should return empty array and totalCount 0 when post has no comments', async () => {
    commentModel.find.mockReturnValue({
      sort: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue([]),
    });
    commentModel.countDocuments.mockResolvedValue(0);

    const result = await service.getCommentsByPostId('post-1', '2', '0');
    expect(result).toEqual({ totalCount: 0, comments: [] });
  });

  it('should return comments and totalCount for a post', async () => {
    const mockComments = [{ _id: 'c1', content: 'Nice article!' }];
    commentModel.find.mockReturnValue({
      sort: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue(mockComments),
    });
    commentModel.countDocuments.mockResolvedValue(1);

    const result = await service.getCommentsByPostId('post-1', '2', '0');
    expect(result).toEqual({ totalCount: 1, comments: mockComments });
  });

  it('should throw 422 when user already commented on the post', async () => {
    commentModel.findOne.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ _id: 'existing-comment' }),
    });

    await expect(
      service.createComment('user-1', { content: 'Hello', postId: 'post-1' }),
    ).rejects.toThrow(HttpException);
  });
});
