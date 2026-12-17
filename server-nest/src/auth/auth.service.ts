import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { Model } from 'mongoose';
import { FilesService } from '../files/files.service';
import { Role, RoleDocument } from '../users/schemas/role.schema';
import { User, UserDocument } from '../users/schemas/user.schema';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';
import { JwtPayload } from './guards/jwt-auth.guard';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Role.name) private readonly roleModel: Model<RoleDocument>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly filesService: FilesService,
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

  async signup(dto: SignupDto, file?: Express.Multer.File) {
    const { username, email, password } = dto;
    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await this.userModel
      .findOne({ email: normalizedEmail })
      .exec();

    if (existingUser) {
      this.filesService.removeFileIfExists(file?.path);
      throw new HttpException(
        { message: 'User with this email already exists' },
        HttpStatus.CONFLICT,
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userRole = await this.roleModel.findOne({ value: 'USER' }).exec();
    const roleValue = userRole?.value ?? 'USER';
    const imagePath = this.filesService.normalizePath(file?.path);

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
      this.filesService.removeFileIfExists(file?.path);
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
          message: 'Невірні облікові дані, не вдалося увійти',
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
          message: 'Невірні облікові дані, не вдалося увійти',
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
}
