
import { Injectable, CanActivate, ExecutionContext, ForbiddenException, BadGatewayException, BadRequestException } from '@nestjs/common';
import { Observable } from 'rxjs';
import { JwtService } from '@nestjs/jwt';
import { UserService } from 'src/user/user.service';
//phan quyen
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwtService: JwtService, private userService: UserService) {

  }
  async canActivate(
    context: ExecutionContext,
  ): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    try {
      const token = request.headers.authorization.split(' ')[1];
      if (!token) {
        throw new ForbiddenException('Please provide access token');
      }

      const payload = await this.jwtService.verifyAsync(token, {
        secret: process.env.JWT_SECRET,
      });

      const user = await this.userService.findByEmail(payload.email);
      if (!user) {
        throw new BadRequestException('User not found');
      }

      request.user = user;
    } catch (error) {
      throw new ForbiddenException('Invalid token');
    }
    return true;
  }
}
