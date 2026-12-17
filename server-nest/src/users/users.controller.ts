import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Query,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { multerImageOptions } from '../files/multer.config';
import { ChangeRoleDto } from './dto/change-role.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('OWNER')
  getUsers() {
    return this.usersService.getUsers();
  }

  @Get('profile/:uid')
  @UseGuards(JwtAuthGuard)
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

  @Patch('update-profile/:uid')
  @UseGuards(JwtAuthGuard)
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
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('OWNER')
  changeUserRole(@Param('uid') uid: string, @Body() dto: ChangeRoleDto) {
    return this.usersService.changeUserRole(uid, dto.newRole);
  }

  @Delete(':uid')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('OWNER')
  deleteUser(@Param('uid') uid: string) {
    return this.usersService.deleteUser(uid);
  }
}
