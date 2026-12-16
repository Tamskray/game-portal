import { IsEmail, IsString, Length } from 'class-validator';

export class UpdateProfileDto {
  @IsString()
  @Length(3, 24, { message: 'Username must be from 3 to 24 characters' })
  username: string;

  @IsEmail({}, { message: 'Email is not valid' })
  email: string;
}
