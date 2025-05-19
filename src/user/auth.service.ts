import { BadGatewayException, BadRequestException, Injectable, Request } from "@nestjs/common";
import { JwtService } from '@nestjs/jwt';
import { RegisterUserDto } from "./dtos/registerUser.dto";
import { UserService } from "./user.service";
import * as bcrypt from 'bcrypt';
import { LoginUserDto } from "./dtos/login.dto";

@Injectable()
export class AuthService {
    constructor(private jwtService: JwtService, private userService: UserService) { }

    async register(requestBody: RegisterUserDto) {
        const userByEmail = await this.userService.findByEmail(requestBody.email);
        if (userByEmail) {
            throw new BadRequestException('Email already exists');
        }

        //hash password
        const hashedPassword = await bcrypt.hash(requestBody.password, 10);
        requestBody.password = hashedPassword;

        //save to database
        const savedUser = await this.userService.create(requestBody);

        //generate jwt token
        const payload = {
            id: savedUser.id,
            firstName: savedUser.firstName,
            lastName: savedUser.lastName,
            email: savedUser.email,
            role: savedUser.role,
        };
        const access_token = await this.jwtService.signAsync(payload, {
            secret: process.env.JWT_SECRET,
        })

        return {
            msg: 'User created',
            access_token,
        };
    }

    async login(requestBody: LoginUserDto) {
        const userByEmail = await this.userService.findByEmail(requestBody.email);
        if (!userByEmail) {
            throw new BadRequestException('Invalid email or password');
        }

        const isPasswordValid = await bcrypt.compare(requestBody.password, userByEmail.password);
        if (!isPasswordValid) {
            throw new BadRequestException('Invalid email or password');
        }

        //generate jwt token
        const payload = {
            id: userByEmail.id,
            firstName: userByEmail.firstName,
            lastName: userByEmail.lastName,
            email: userByEmail.email,
            role: userByEmail.role,
        };
        const access_token = await this.jwtService.signAsync(payload, {
            secret: process.env.JWT_SECRET,
        })

        return {
            msg: 'Login successful',
            access_token,
            userInfo: {
                id: userByEmail.id,
                name: `${userByEmail.firstName} ${userByEmail.lastName}`,
                email: userByEmail.email
            }
        };

    }

    // getCurrentUser(@Request() req) { 
    //     return req.currentUser;  
    // }
}