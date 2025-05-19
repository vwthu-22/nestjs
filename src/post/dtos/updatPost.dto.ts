import { IsNotEmpty, Length, MaxLength} from "class-validator";

export class UpdatePostDto {

    @IsNotEmpty()
    @Length(4, 30)
    title: string;

    @MaxLength(255, {
        message: 'Description is too long',
    })
    description: string;
}