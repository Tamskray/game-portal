import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import * as fs from 'fs';
import { Model } from 'mongoose';
import { CreateGameDto } from './dto/create-game.dto';
import { UpdateGameDto } from './dto/update-game.dto';
import { Game, GameDocument } from './schemas/game.schema';

@Injectable()
export class GamesService {
  constructor(
    @InjectModel(Game.name) private readonly gameModel: Model<GameDocument>,
    private readonly configService: ConfigService,
  ) {}

  private removeFileIfExists(filePath?: string | null): void {
    if (!filePath) return;
    fs.unlink(filePath, (err) => {
      if (err) {
        console.error('Failed to delete image:', err);
      }
    });
  }

  async getGames() {
    try {
      return await this.gameModel.find().exec();
    } catch (err: any) {
      throw new HttpException(
        { message: err?.message || 'Failed to fetch games' },
        HttpStatus.NOT_FOUND,
      );
    }
  }

  async getGameById(gameId: string) {
    let game: GameDocument | null;
    try {
      game = await this.gameModel.findById(gameId).exec();
    } catch {
      throw new HttpException(
        { message: 'Something went wrong, could not find a game' },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    if (!game) {
      throw new HttpException(
        { message: 'Could not find game for provided id' },
        HttpStatus.NOT_FOUND,
      );
    }

    let gameInfo: any;
    let steamAppId: number | undefined;

    try {
      const response = await fetch(
        `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(game.title)}&l=english&cc=ua`,
      );
      gameInfo = await response.json();
      steamAppId = gameInfo?.items?.[0]?.id;
    } catch (err) {
      console.log(err);
    }

    let achievements: any;
    try {
      const steamKey = this.configService.get<string>('STEAM_KEY');
      const response = await fetch(
        `https://api.steampowered.com/ISteamUserStats/GetSchemaForGame/v2/?appid=${steamAppId}&key=${steamKey}`,
      );
      achievements = await response.json();
    } catch (err) {
      console.log(err);
    }

    let steamGameDetailInfo: any;
    try {
      const response = await fetch(
        `https://store.steampowered.com/api/appdetails/?appids=${steamAppId}`,
      );
      steamGameDetailInfo = await response.json();
    } catch (err) {
      console.log(err);
    }

    return {
      game,
      steamAppId,
      gameInfo,
      achievements,
      steamGameDetailInfo,
    };
  }

  async searchGame(searchQuery?: string) {
    try {
      if (!searchQuery) {
        return '';
      }

      const games = await this.gameModel
        .aggregate([
          {
            $search: {
              index: 'game-search',
              autocomplete: {
                query: searchQuery,
                path: 'title',
              },
            },
          },
          { $limit: 5 },
          {
            $project: {
              _id: 1,
              title: 1,
              developer: 1,
              image: 1,
            },
          },
        ])
        .exec();

      if (games.length === 0 && searchQuery.length > 2) {
        return 'Нічого не знайдено';
      }

      return games;
    } catch {
      throw new HttpException(
        { error: 'Error with searching games' },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async createGame(dto: CreateGameDto, file?: Express.Multer.File) {
    const imagePath = file ? file.path.replace(/\\/g, '/') : undefined;

    const newGame = new this.gameModel({
      title: dto.title,
      description: dto.description,
      developer: dto.developer,
      platforms: dto.platforms,
      date: dto.date,
      image: imagePath,
      hours: [],
      achievements: [],
    });

    try {
      await newGame.save();
    } catch (err) {
      this.removeFileIfExists(file?.path);
      throw new HttpException(
        { message: 'Creating game failed, please try again later', err },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    return newGame;
  }

  async updateGame(
    gameId: string,
    dto: UpdateGameDto,
    file?: Express.Multer.File,
  ) {
    let game: GameDocument | null;
    try {
      game = await this.gameModel.findById(gameId).exec();
    } catch (err) {
      this.removeFileIfExists(file?.path);
      throw new HttpException(
        { message: 'Something went wrong, could not find a game', err },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    if (!game) {
      this.removeFileIfExists(file?.path);
      throw new HttpException(
        { message: 'Could not find game for this id' },
        HttpStatus.NOT_FOUND,
      );
    }

    if (file) {
      this.removeFileIfExists(game.image);
      game.image = file.path.replace(/\\/g, '/');
    }

    game.title = dto.title;
    game.description = dto.description;
    game.developer = dto.developer;
    game.platforms = dto.platforms;
    game.date = new Date(dto.date);

    try {
      await game.save();
    } catch (err) {
      throw new HttpException(
        { message: 'Something went wrong, could not update a game', err },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    return game;
  }

  async deleteGame(gameId: string) {
    const game = await this.gameModel.findById(gameId).exec();
    if (!game) {
      throw new HttpException(
        { message: 'Could not find game for this id' },
        HttpStatus.NOT_FOUND,
      );
    }

    this.removeFileIfExists(game.image);
    await this.gameModel.findByIdAndDelete(gameId).exec();

    return { message: 'Game deleted succesfully' };
  }
}
