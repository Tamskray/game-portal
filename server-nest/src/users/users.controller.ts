import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { multerImageOptions } from '../common/config/multer.config';
import { AuthGuard } from '../common/guards/auth.guard';
import { ChangeRoleDto } from './dto/change-role.dto';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  getUsers(@Query('token') token?: string) {
    return this.usersService.getUsers(token);
  }

  @Get('profile/:uid')
  @UseGuards(AuthGuard)
  async getUserProfileInfoById(
    @Param('uid') uid: string,
    @Res({ passthrough: true }) res: Response,
    @Query('limit') limit?: string,
    @Query('page') page?: string,
  ) {
    const { totalCount, profile } =
      await this.usersService.getUserProfileInfoById(uid, limit, page);
    res.header('Access-Control-Expose-Headers', 'X-Total-Count');
    res.header('X-Total-Count', String(totalCount));
    return profile;
  }

  @Get(':uid')
  getUserById(@Param('uid') uid: string) {
    return this.usersService.getUserById(uid);
  }

  @Post('signup')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor('image', multerImageOptions))
  signup(@Body() dto: SignupDto, @UploadedFile() file?: Express.Multer.File) {
    return this.usersService.signup(dto, file);
  }

  @Post('login')
  @HttpCode(HttpStatus.CREATED)
  login(@Body() dto: LoginDto) {
    return this.usersService.login(dto);
  }

  @Patch('update-profile/:uid')
  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor('image', multerImageOptions))
  updateUserProfile(
    @Param('uid') uid: string,
    @Req() req: any,
    @Body() dto: UpdateProfileDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.usersService.updateUserProfile(
      uid,
      req.userData.userId,
      dto,
      file,
    );
  }

  @Patch('role/:uid')
  changeUserRole(@Param('uid') uid: string, @Body() dto: ChangeRoleDto) {
    return this.usersService.changeUserRole(uid, dto.newRole);
  }

  @Delete(':uid')
  deleteUser(@Param('uid') uid: string) {
    return this.usersService.deleteUser(uid);
  }
}
