import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema()
export class User {
  @Prop({ required: true })
  username: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true, minlength: 4 })
  password: string;

  @Prop({ required: false })
  image?: string;

  @Prop({ type: [{ type: String, ref: 'Role' }] })
  roles: string[];

  @Prop({
    type: [{ type: MongooseSchema.Types.ObjectId, ref: 'Post' }],
    default: [],
  })
  posts: Types.ObjectId[];
}

export const UserSchema = SchemaFactory.createForClass(User);
