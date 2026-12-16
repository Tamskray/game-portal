import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type GameDocument = HydratedDocument<Game>;

@Schema()
export class Game {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  developer: string;

  @Prop({ required: true })
  platforms: string;

  @Prop({ type: Date, required: true })
  date: Date;

  @Prop({ required: false })
  image?: string;

  @Prop({ type: Array, default: [] })
  hours: unknown[];

  @Prop({ type: Array, default: [] })
  achievements: unknown[];
}

export const GameSchema = SchemaFactory.createForClass(Game);
