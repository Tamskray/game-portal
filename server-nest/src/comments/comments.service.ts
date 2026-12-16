import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Post, PostDocument } from '../posts/schemas/post.schema';
import { User, UserDocument } from '../users/schemas/user.schema';
import { CreateCommentDto } from './dto/create-comment.dto';
import { Comment, CommentDocument } from './schemas/comment.schema';

@Injectable()
export class CommentsService {
  constructor(
    @InjectModel(Comment.name)
    private readonly commentModel: Model<CommentDocument>,
    @InjectModel(Post.name) private readonly postModel: Model<PostDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async getCommentsByPostId(postId: string, limit?: string, page?: string) {
    const pageSize = limit ? parseInt(limit, 10) : 0;
    const pageNumber = page ? parseInt(page, 10) : 0;

    let comments: CommentDocument[];
    let totalCount: number;
    try {
      comments = await this.commentModel
        .find({ postId })
        .sort({ date: -1 })
        .limit(pageSize)
        .skip(pageSize * pageNumber)
        .exec();

      totalCount = await this.commentModel.countDocuments({ postId });
    } catch {
      throw new HttpException(
        { message: 'Something went wrong, could not find a comments' },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    if (!comments || comments.length === 0) {
      throw new HttpException(
        { message: 'Could not find comments for the provided post id' },
        HttpStatus.NOT_FOUND,
      );
    }

    return { totalCount, comments };
  }

  async createComment(userId: string, dto: CreateCommentDto) {
    const existingComment = await this.commentModel
      .findOne({ creatorId: userId, postId: dto.postId })
      .exec();

    if (existingComment) {
      throw new HttpException(
        { message: 'Comment by this user already exists' },
        HttpStatus.UNPROCESSABLE_ENTITY,
      );
    }

    const post = await this.postModel.findById(dto.postId).exec();
    if (!post) {
      throw new HttpException(
        { message: 'Could not find post for provided id' },
        HttpStatus.NOT_FOUND,
      );
    }

    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      throw new HttpException(
        { message: 'Could not find user for provided id' },
        HttpStatus.NOT_FOUND,
      );
    }

    const newComment = new this.commentModel({
      content: dto.content,
      creatorId: userId,
      postId: dto.postId,
      date: Date.now(),
    });

    try {
      await newComment.save();
      await this.postModel
        .findByIdAndUpdate(dto.postId, { $push: { comments: newComment.id } })
        .exec();
    } catch {
      throw new HttpException(
        { message: 'Creating comment failed, please try again later' },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    return newComment;
  }

  async deleteComment(commentId: string, userId: string) {
    let comment: CommentDocument | null;
    try {
      comment = await this.commentModel.findById(commentId).exec();
    } catch {
      throw new HttpException(
        { message: 'Something went wrong, could not find a comment' },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    if (!comment) {
      throw new HttpException(
        { message: 'Could not find comment for this id' },
        HttpStatus.NOT_FOUND,
      );
    }

    if (comment.creatorId.toString() !== userId) {
      throw new HttpException(
        { message: 'You are not allowed to delete this comment' },
        HttpStatus.FORBIDDEN,
      );
    }

    await this.commentModel.findByIdAndDelete(commentId).exec();
    await this.postModel
      .findByIdAndUpdate(comment.postId, { $pull: { comments: commentId } })
      .exec();

    return { message: 'Comment deleted successfully' };
  }
}
