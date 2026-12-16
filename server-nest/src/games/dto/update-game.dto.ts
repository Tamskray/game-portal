import { IsString } from 'class-validator';

export class UpdateGameDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsString()
  developer: string;

  @IsString()
  platforms: string;

  @IsString()
  date: string;
}
