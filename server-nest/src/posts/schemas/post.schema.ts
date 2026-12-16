import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type PostDocument = HydratedDocument<Post>;

@Schema()
export class Post {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  rubric: string;

  @Prop({ required: true })
  content: string;

  @Prop({ required: true })
  description: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, required: true, ref: 'User' })
  creator: Types.ObjectId;

  @Prop({ type: Map, of: Boolean })
  likes?: Map<string, boolean>;

  @Prop({
    type: [{ type: MongooseSchema.Types.ObjectId, ref: 'Comment' }],
    default: [],
  })
  comments: Types.ObjectId[];

  @Prop({ type: Date, default: Date.now })
  date: Date;

  @Prop({ required: false })
  image?: string;
}

export const PostSchema = SchemaFactory.createForClass(Post);
