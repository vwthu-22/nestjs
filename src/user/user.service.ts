import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { NotFoundError } from 'rxjs';
import { CreateUserDto } from './dtos/createUser.dto';
import { UpdateUserDto } from './dtos/updateUser.dto';
import { RegisterUserDto } from './dtos/registerUser.dto';
import { Permission } from 'src/helpers/checkPermission.helper';

@Injectable()
export class UserService {
    constructor(@InjectRepository(User) private userRepository: Repository<User>) { }

    //crud
    create(requestBody: RegisterUserDto) {
        const user = this.userRepository.create(requestBody);

        return this.userRepository.save(user);
    }

    findAll() {
        return this.userRepository.find();
    }

    findById(id: number) {
        return this.userRepository.findOneBy({ id });
    }
    findByEmail(email: string) {
        return this.userRepository.findOneBy({ email });
    }

    async updateById(id: number, requestBody: UpdateUserDto, currentUser: User) {
        if (requestBody.role) {
            throw new BadRequestException('You cannot change your role');
        }

        let user = await this.findById(id)

        if (!user) {
            throw new NotFoundException('User not found');
        }

        Permission.check(id, currentUser);

        user = { ...user, ...requestBody };

        const hashedPassword = await bcrypt.hash(requestBody.password, 10);
        
        requestBody.password = hashedPassword;

        if (user) {
            return this.userRepository.save(user);
        } else {
            return null;
        }

    }

    async deleteById(id: number, currentUser: User) {
        const user = await this.userRepository.findOneBy({ id });
        Permission.check(id, currentUser);
        if (!user) {
            throw new NotFoundException('User not found');
        }
        return this.userRepository.remove(user);
    }
}
