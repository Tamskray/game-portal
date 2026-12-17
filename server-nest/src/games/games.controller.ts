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
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { multerImageOptions } from '../files/multer.config';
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
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'OWNER')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor('image', multerImageOptions))
  createGame(
    @Body() dto: CreateGameDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.gamesService.createGame(dto, file);
  }

  @Patch(':gid')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'OWNER')
  @UseInterceptors(FileInterceptor('image', multerImageOptions))
  updateGame(
    @Param('gid') gid: string,
    @Body() dto: UpdateGameDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.gamesService.updateGame(gid, dto, file);
  }

  @Delete(':gid')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'OWNER')
  deleteGame(@Param('gid') gid: string) {
    return this.gamesService.deleteGame(gid);
  }
}
