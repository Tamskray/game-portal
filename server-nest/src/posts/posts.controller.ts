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
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { multerImageOptions } from '../files/multer.config';
import { CreatePostDto } from './dto/create-post.dto';
import { LikePostDto } from './dto/like-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostsService } from './posts.service';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  private async sendPostsResponse(
    res: Response,
    filter: { rubric?: string; creator?: string },
    limit?: string,
    page?: string,
  ) {
    const { totalCount, posts, likesCount } = await this.postsService.getPosts(
      filter,
      limit,
      page,
    );
    res.header('Access-Control-Expose-Headers', 'X-Total-Count');
    res.header('X-Total-Count', String(totalCount));
    return { posts, likesCount };
  }

  @Get()
  getAllPosts(
    @Res({ passthrough: true }) res: Response,
    @Query('limit') limit?: string,
    @Query('page') page?: string,
  ) {
    return this.sendPostsResponse(res, {}, limit, page);
  }

  @Get('news')
  getNewsPosts(
    @Res({ passthrough: true }) res: Response,
    @Query('limit') limit?: string,
    @Query('page') page?: string,
  ) {
    return this.sendPostsResponse(res, { rubric: 'Новини' }, limit, page);
  }

  @Get('articles')
  getArticlePosts(
    @Res({ passthrough: true }) res: Response,
    @Query('limit') limit?: string,
    @Query('page') page?: string,
  ) {
    return this.sendPostsResponse(res, { rubric: 'Статті' }, limit, page);
  }

  @Get('reviews')
  getReviewPosts(
    @Res({ passthrough: true }) res: Response,
    @Query('limit') limit?: string,
    @Query('page') page?: string,
  ) {
    return this.sendPostsResponse(res, { rubric: 'Огляди' }, limit, page);
  }

  @Get('popular-posts')
  getPopularPosts() {
    return this.postsService.getPopularPosts();
  }

  @Get('search')
  searchPosts(@Query('q') q?: string) {
    return this.postsService.searchPosts(q);
  }

  @Get('user/:uid')
  getUserPosts(
    @Param('uid') uid: string,
    @Res({ passthrough: true }) res: Response,
    @Query('limit') limit?: string,
    @Query('page') page?: string,
  ) {
    return this.sendPostsResponse(res, { creator: uid }, limit, page);
  }

  @Get(':pid')
  getPostById(@Param('pid') pid: string) {
    return this.postsService.getPostById(pid);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'OWNER')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor('image', multerImageOptions))
  createPost(
    @Req() req: any,
    @Body() dto: CreatePostDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.postsService.createPost(req.userData.userId, dto, file);
  }

  @Patch(':pid/like')
  @UseGuards(JwtAuthGuard)
  updatePostLike(@Param('pid') pid: string, @Body() dto: LikePostDto) {
    return this.postsService.updatePostLike(pid, dto.userId);
  }

  @Patch(':pid')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'OWNER')
  @UseInterceptors(FileInterceptor('image', multerImageOptions))
  updatePost(
    @Param('pid') pid: string,
    @Req() req: any,
    @Body() dto: UpdatePostDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.postsService.updatePost(pid, req.userData.userId, dto, file);
  }

  @Delete(':pid')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'OWNER')
  deletePost(@Param('pid') pid: string) {
    return this.postsService.deletePost(pid);
  }
}
