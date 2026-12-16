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
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { multerImageOptions } from '../common/config/multer.config';
import { AuthGuard } from '../common/guards/auth.guard';
import { CreateGameDto } from './dto/create-game.dto';
import { UpdateGameDto } from './dto/update-game.dto';
import { GamesService } from './games.service';

@Controller('games')
export class GamesController {
  constructor(private readonly gamesService: GamesService) {}

  @Get()
  getGames() {
    return this.gamesService.getGames();
  }

  @Get('search')
  searchGame(@Query('q') q?: string) {
    return this.gamesService.searchGame(q);
  }

  @Get(':gid')
  getGameById(@Param('gid') gid: string) {
    return this.gamesService.getGameById(gid);
  }

  @Post()
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor('image', multerImageOptions))
  createGame(
    @Body() dto: CreateGameDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.gamesService.createGame(dto, file);
  }

  @Patch(':gid')
  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor('image', multerImageOptions))
  updateGame(
    @Param('gid') gid: string,
    @Body() dto: UpdateGameDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.gamesService.updateGame(gid, dto, file);
  }

  @Delete(':gid')
  @UseGuards(AuthGuard)
  deleteGame(@Param('gid') gid: string) {
    return this.gamesService.deleteGame(gid);
  }
}
