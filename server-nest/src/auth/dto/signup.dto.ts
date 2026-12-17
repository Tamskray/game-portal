import { IsEmail, IsString, Length } from 'class-validator';

export class SignupDto {
  @IsString()
  @Length(3, 24, { message: 'Username must be from 3 to 24 characters' })
  username: string;

  @IsEmail({}, { message: 'Email is not valid' })
  email: string;

  @IsString()
  @Length(4, 24, { message: 'Password must be from 4 to 24 characters' })
  password: string;
}
