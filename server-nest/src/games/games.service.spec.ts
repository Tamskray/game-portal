import { HttpException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { FilesService } from '../files/files.service';
import { GamesService } from './games.service';
import { Game } from './schemas/game.schema';

describe('GamesService', () => {
  let service: GamesService;
  let gameModel: {
    find: jest.Mock;
    findById: jest.Mock;
    findByIdAndDelete: jest.Mock;
  };
  let filesService: { removeFileIfExists: jest.Mock };

  beforeEach(async () => {
    gameModel = {
      find: jest.fn(),
      findById: jest.fn(),
      findByIdAndDelete: jest.fn(),
    };
    filesService = { removeFileIfExists: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GamesService,
        { provide: getModelToken(Game.name), useValue: gameModel },
        { provide: ConfigService, useValue: { get: jest.fn() } },
        { provide: FilesService, useValue: filesService },
      ],
    }).compile();

    service = module.get<GamesService>(GamesService);
  });

  it('should return all games', async () => {
    const mockGames = [{ _id: 'g1', title: 'The Witcher 3' }];
    gameModel.find.mockReturnValue({
      exec: jest.fn().mockResolvedValue(mockGames),
    });

    const result = await service.getGames();
    expect(result).toEqual(mockGames);
  });

  it('should throw 404 when deleting non-existent game', async () => {
    gameModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    await expect(service.deleteGame('missing-id')).rejects.toThrow(
      HttpException,
    );
  });

  it('should remove image file and delete game when game exists', async () => {
    gameModel.findById.mockReturnValue({
      exec: jest
        .fn()
        .mockResolvedValue({ _id: 'g1', image: 'uploads/images/g1.png' }),
    });
    gameModel.findByIdAndDelete.mockReturnValue({
      exec: jest.fn().mockResolvedValue(true),
    });

    const result = await service.deleteGame('g1');
    expect(filesService.removeFileIfExists).toHaveBeenCalledWith(
      'uploads/images/g1.png',
    );
    expect(result).toEqual({ message: 'Game deleted succesfully' });
  });
});
