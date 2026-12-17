import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Post, PostDocument } from '../schemas/post.schema';
import { PostSearchStrategy } from './post-search.strategy';

@Injectable()
export class AtlasPostSearchStrategy implements PostSearchStrategy {
  constructor(
    @InjectModel(Post.name) private readonly postModel: Model<PostDocument>,
  ) {}

  async search(query: string): Promise<any[]> {
    return this.postModel
      .aggregate([
        {
          $search: {
            index: 'default',
            autocomplete: {
              query,
              path: 'title',
            },
          },
        },
        { $limit: 5 },
        {
          $project: {
            _id: 1,
            title: 1,
            rubric: 1,
            description: 1,
            content: 1,
            likes: 1,
            comments: 1,
            creator: 1,
            date: 1,
            image: 1,
          },
        },
      ])
      .exec();
  }
}
