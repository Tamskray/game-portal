import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Comment, CommentDocument } from '../comments/schemas/comment.schema';
import { FilesService } from '../files/files.service';
import { Post, PostDocument } from '../posts/schemas/post.schema';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { User, UserDocument } from './schemas/user.schema';

const FALLBACK_CREATOR_ID = '64909f9c879bf0b06b4afc4a';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Comment.name)
    private readonly commentModel: Model<CommentDocument>,
    @InjectModel(Post.name) private readonly postModel: Model<PostDocument>,
    private readonly filesService: FilesService,
  ) {}

  async getUsers() {
    return this.userModel
      .find({ roles: { $ne: 'OWNER' } }, '-password')
      .sort({ roles: 1 })
      .exec();
  }

  async getUserById(userId: string) {
    try {
      const user = await this.userModel.findById(userId).exec();
      if (!user) {
        throw new HttpException(
          { message: 'User not found' },
          HttpStatus.NOT_FOUND,
        );
      }

      return {
        userId: user.id,
        username: user.username,
        posts: user.posts,
        image: user.image || null,
      };
    } catch (err: any) {
      if (err instanceof HttpException) throw err;
      throw new HttpException(
        { message: err?.message || 'User not found' },
        HttpStatus.NOT_FOUND,
      );
    }
  }

  async getUserProfileInfoById(userId: string, limit?: string, page?: string) {
    const pageSize = limit ? parseInt(limit, 10) : 0;
    const pageNumber = page ? parseInt(page, 10) : 0;

    try {
      const user = await this.userModel.findById(userId).exec();
      if (!user) {
        throw new HttpException(
          { message: 'User not found' },
          HttpStatus.NOT_FOUND,
        );
      }

      const comments = await this.commentModel
        .find({ creatorId: userId })
        .sort({ date: -1 })
        .limit(pageSize)
        .skip(pageSize * pageNumber)
        .exec();

      const totalCount = await this.commentModel.countDocuments({
        creatorId: userId,
      });

      return {
        totalCount,
        profile: {
          userId: user.id,
          email: user.email,
          username: user.username,
          image: user.image || null,
          comments,
        },
      };
    } catch (err: any) {
      if (err instanceof HttpException) throw err;
      throw new HttpException(
        { message: err?.message || 'Failed to load profile' },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async changeUserRole(userId: string, newRole: string) {
    const existingUser = await this.userModel.findById(userId).exec();
    if (!existingUser) {
      throw new HttpException(
        { message: 'User with provided Id not found' },
        HttpStatus.NOT_FOUND,
      );
    }

    existingUser.roles = [newRole];
    await existingUser.save();

    return { message: 'Role updated succesfully' };
  }

  async deleteUser(userId: string) {
    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      throw new HttpException(
        { message: 'Could not find user for this id' },
        HttpStatus.NOT_FOUND,
      );
    }

    const newCreator = await this.userModel
      .findById(FALLBACK_CREATOR_ID)
      .exec();

    if (newCreator) {
      await this.postModel.updateMany(
        { creator: userId },
        { $set: { creator: FALLBACK_CREATOR_ID } },
      );
      newCreator.posts = newCreator.posts.concat(user.posts);
      await newCreator.save();
    }

    this.filesService.removeFileIfExists(user.image);
    await this.commentModel.deleteMany({ creatorId: userId });
    await this.userModel.findByIdAndDelete(userId).exec();

    return { message: 'User deleted successfully' };
  }

  async updateUserProfile(
    userId: string,
    currentUserId: string,
    dto: UpdateProfileDto,
    file?: Express.Multer.File,
  ) {
    const existingUser = await this.userModel.findById(userId).exec();
    if (!existingUser) {
      this.filesService.removeFileIfExists(file?.path);
      throw new HttpException(
        { message: 'Something went wrong, could not find a user' },
        HttpStatus.NOT_FOUND,
      );
    }

    if (existingUser._id.toString() !== currentUserId) {
      this.filesService.removeFileIfExists(file?.path);
      throw new HttpException(
        { message: 'You are not allowed to edit this user profile' },
        HttpStatus.FORBIDDEN,
      );
    }

    const normalizedEmail = dto.email.toLowerCase().trim();
    const existingUserWithNewEmail = await this.userModel
      .findOne({ email: normalizedEmail })
      .exec();

    if (
      existingUserWithNewEmail &&
      existingUserWithNewEmail._id.toString() !== userId
    ) {
      this.filesService.removeFileIfExists(file?.path);
      throw new HttpException(
        { message: 'Введена пошта вже використовується.' },
        HttpStatus.CONFLICT,
      );
    }

    if (file) {
      this.filesService.removeFileIfExists(existingUser.image);
      existingUser.image = this.filesService.normalizePath(file.path);
    }

    existingUser.username = dto.username;
    existingUser.email = normalizedEmail;

    await existingUser.save();
    return {
      userId: existingUser.id,
      username: existingUser.username,
      email: existingUser.email,
      image: existingUser.image || null,
      roles: existingUser.roles,
    };
  }
}
