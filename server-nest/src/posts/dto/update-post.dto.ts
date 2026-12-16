import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class UpdatePostDto {
  @IsString()
  @IsNotEmpty({ message: 'Title cannot be empty' })
  title: string;

  @IsString()
  @IsNotEmpty({ message: 'Rubric cannot be empty' })
  rubric: string;

  @IsString()
  @MinLength(5, { message: 'Description must be at least 5 characters' })
  description: string;

  @IsString()
  @IsNotEmpty({ message: 'Content cannot be empty' })
  content: string;
}
