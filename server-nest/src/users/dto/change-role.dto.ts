import { IsString } from 'class-validator';

export class ChangeRoleDto {
  @IsString()
  newRole: string;
}
