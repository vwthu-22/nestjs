import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Exclude } from 'class-transformer';
import { Post } from 'src/post/post.entity';

export enum Roles {
    USER = 'USER',
    ADMIN = 'ADMIN', 
    MOD = 'MOD'
}

@Entity()
export class User{
        @PrimaryGeneratedColumn()
        id: number;

        @Column()
        firstName: string;

        @Column()
        lastName: string;

        @Column()
        email: string;

        @Column()
        @Exclude()
        password: string;

        @Column({default: Roles.USER})
        @Exclude()
        role: Roles;

        @OneToMany(() => Post, (post) => post.user) 
        posts: Post[];
}