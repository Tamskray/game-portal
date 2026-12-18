import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';

@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get('post/:pid')
  async getCommentsByPostId(
    @Param('pid') pid: string,
    @Res({ passthrough: true }) res: Response,
    @Query('limit') limit?: string,
    @Query('page') page?: string,
  ) {
    const { totalCount, comments } =
      await this.commentsService.getCommentsByPostId(pid, limit, page);
    res.header('Access-Control-Expose-Headers', 'X-Total-Count');
    res.header('X-Total-Count', String(totalCount));
    return comments;
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  createComment(@Req() req: any, @Body() dto: CreateCommentDto) {
    return this.commentsService.createComment(req.userData.userId, dto);
  }

  @Delete(':cid')
  @UseGuards(JwtAuthGuard)
  deleteComment(@Param('cid') cid: string, @Req() req: any) {
    return this.commentsService.deleteComment(cid, req.userData.userId);
  }
}
