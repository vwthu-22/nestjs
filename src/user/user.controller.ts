import { Controller, Get, Post, Body, Query, Param, Put, Delete, ParseIntPipe, UseInterceptors, ClassSerializerInterceptor, UseGuards, Request } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dtos/createUser.dto';
import { UpdateUserDto } from './dtos/updateUser.dto';
import { AuthGuard } from 'src/guards/auth.guard';
import { AuthService } from './auth.service';
import { RegisterUserDto } from './dtos/registerUser.dto';
import { LoginUserDto } from './dtos/login.dto';
import { CurrentUser } from './decorator/currentUser.decorator';
import { User } from './user.entity';
import { RoleGuard } from 'src/guards/role.guard';

@Controller('/api/v1/users')//định dạng controller
@UseInterceptors(ClassSerializerInterceptor) //ẩn password(xem trong file emtity)
export class UserController {
    constructor(private userService: UserService, private authService: AuthService) { }
    // @Post()
    // createUser(@Body() requestBody: CreateUserDto) {
    //     return this.userService.create(requestBody);
    // }

    @Get()
    @UseGuards(new RoleGuard(['user', 'admin']))//kiểm tra quyền truy cập của người dùng
    @UseGuards(AuthGuard)//kiểm tra quyền truy cập của người dùng//cái này đang bị chặn bởi auth guard
    getAllUsers() {
        return this.userService.findAll();
    }

    @Get('/current-user')
    @UseGuards(AuthGuard)
    getCurrentUser(@CurrentUser() currentUser: User) {
        return currentUser;
    }

    @Get('/:id')
    getUserById(@Param('id', ParseIntPipe) id: number) {
        return this.userService.findById(id);
    }

    @Put('/:id')
    @UseGuards(new RoleGuard(['user', 'admin', 'mod']))
    @UseGuards(AuthGuard)
    updateUserById(@Param('id', ParseIntPipe) id: number,
        @Body() requestBody: UpdateUserDto,
        @CurrentUser() currentUser: User 
    ) {
        return this.userService.updateById(id, requestBody, currentUser);
    }

    @Delete('/:id')
    @UseGuards(new RoleGuard(['user', 'admin', 'mod']))
    @UseGuards(AuthGuard)
    deleteUserById(@Param('id', ParseIntPipe) id: number,
    @CurrentUser() currentUser: User ) {
        return this.userService.deleteById(id, currentUser);
    }

    @Post("/register")
    register(@Body() requestBody: RegisterUserDto) {
        return this.authService.register(requestBody);
    }

    @Post("/login")
    loginUser(@Body() requestBody: LoginUserDto) {
        return this.authService.login(requestBody);
    }
}

