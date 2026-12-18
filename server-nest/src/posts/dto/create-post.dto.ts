import { IsString } from 'class-validator';

export class CreatePostDto {
  @IsString()
  title: string;

  @IsString()
  rubric: string;

  @IsString()
  description: string;

  @IsString()
  content: string;
}
