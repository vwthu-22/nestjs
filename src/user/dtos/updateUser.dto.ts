
import { IsEmail, IsNotEmpty } from 'class-validator';
import { Roles } from '../user.entity';

export class UpdateUserDto {
  @IsEmail()
  email: string;

  @IsNotEmpty()
  firstName: string;

  @IsNotEmpty()
  lastName: string;

  @IsNotEmpty()
  password: string;

  role: Roles;
}
