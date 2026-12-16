import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import * as fs from 'fs';
import { Model } from 'mongoose';
import { JwtPayload } from '../common/guards/auth.guard';
import { Comment, CommentDocument } from '../comments/schemas/comment.schema';
import { Post, PostDocument } from '../posts/schemas/post.schema';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { Role, RoleDocument } from './schemas/role.schema';
import { User, UserDocument } from './schemas/user.schema';

const FALLBACK_CREATOR_ID = '64909f9c879bf0b06b4afc4a';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Role.name) private readonly roleModel: Model<RoleDocument>,
    @InjectModel(Comment.name)
    private readonly commentModel: Model<CommentDocument>,
    @InjectModel(Post.name) private readonly postModel: Model<PostDocument>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  private generateAccessToken(
    userId: string,
    email: string,
    roles: string[],
  ): string {
    const payload: JwtPayload = { userId, email, roles };
    return this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_KEY'),
      expiresIn: '1h',
    });
  }

  private removeFileIfExists(filePath?: string | null): void {
    if (!filePath) return;
    fs.unlink(filePath, (err) => {
      if (err) {
        console.error('Failed to delete image:', err);
      }
    });
  }

  async getUsers(userToken?: string) {
    if (!userToken) {
      throw new HttpException(
        { message: 'Token is required' },
        HttpStatus.NOT_FOUND,
      );
    }

    let decodedToken: JwtPayload;
    try {
      decodedToken = await this.jwtService.verifyAsync<JwtPayload>(userToken, {
        secret: this.configService.get<string>('JWT_KEY'),
      });
    } catch (err: any) {
      throw new HttpException(
        { message: err?.message || 'Invalid token' },
        HttpStatus.NOT_FOUND,
      );
    }

    if (decodedToken.roles?.[0] !== 'OWNER') {
      throw new HttpException(
        { message: "You don't have access" },
        HttpStatus.FORBIDDEN,
      );
    }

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

  async signup(dto: SignupDto, file?: Express.Multer.File) {
    const { username, email, password } = dto;
    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await this.userModel
      .findOne({ email: normalizedEmail })
      .exec();

    if (existingUser) {
      this.removeFileIfExists(file?.path);
      throw new HttpException(
        { message: 'User with this email already exists' },
        HttpStatus.CONFLICT,
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userRole = await this.roleModel.findOne({ value: 'USER' }).exec();
    const roleValue = userRole?.value ?? 'USER';
    const imagePath = file ? file.path.replace(/\\/g, '/') : undefined;

    const newUser = new this.userModel({
      username,
      email: normalizedEmail,
      image: imagePath,
      password: hashedPassword,
      roles: [roleValue],
    });

    try {
      await newUser.save();
    } catch (err) {
      this.removeFileIfExists(file?.path);
      throw new HttpException(
        { message: 'Signing up failed, please try again later', err },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    const token = this.generateAccessToken(
      newUser.id,
      newUser.email,
      newUser.roles,
    );

    return {
      userId: newUser.id,
      username: newUser.username,
      email: newUser.email,
      password: newUser.password,
      token,
      role: newUser.roles[0],
    };
  }

  async login(dto: LoginDto) {
    const { email, password } = dto;
    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await this.userModel
      .findOne({ email: normalizedEmail })
      .exec();

    if (!existingUser) {
      throw new HttpException(
        {
          message: `Невірні облікові дані, користувача з поштою ${email} не знайдено, не вдалося увійти`,
        },
        HttpStatus.FORBIDDEN,
      );
    }

    const isValidPassword = await bcrypt.compare(
      password,
      existingUser.password,
    );

    if (!isValidPassword) {
      throw new HttpException(
        {
          message: 'Невірні облікові дані, невірний пароль, не вдалося увійти',
        },
        HttpStatus.FORBIDDEN,
      );
    }

    const token = this.generateAccessToken(
      existingUser.id,
      existingUser.email,
      existingUser.roles,
    );

    return {
      userId: existingUser.id,
      username: existingUser.username,
      email: existingUser.email,
      token,
      role: existingUser.roles[0],
    };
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
      this.removeFileIfExists(file?.path);
      throw new HttpException(
        { message: 'Something went wrong, could not find a user' },
        HttpStatus.NOT_FOUND,
      );
    }

    if (existingUser._id.toString() !== currentUserId) {
      this.removeFileIfExists(file?.path);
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
      this.removeFileIfExists(file?.path);
      throw new HttpException(
        { message: 'Введена пошта вже використовується.' },
        HttpStatus.CONFLICT,
      );
    }

    if (file) {
      this.removeFileIfExists(existingUser.image);
      existingUser.image = file.path.replace(/\\/g, '/');
    }

    existingUser.username = dto.username;
    existingUser.email = normalizedEmail;

    await existingUser.save();
    return existingUser;
  }
}
