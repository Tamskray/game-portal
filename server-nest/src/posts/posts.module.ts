import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import { Comment, CommentSchema } from '../comments/schemas/comment.schema';
import { FilesModule } from '../files/files.module';
import { User, UserSchema } from '../users/schemas/user.schema';
import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';
import { Post, PostSchema } from './schemas/post.schema';
import { AtlasPostSearchStrategy } from './strategies/atlas-post-search.strategy';
import { POST_SEARCH_STRATEGY } from './strategies/post-search.strategy';
import { RegexPostSearchStrategy } from './strategies/regex-post-search.strategy';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Post.name, schema: PostSchema },
      { name: User.name, schema: UserSchema },
      { name: Comment.name, schema: CommentSchema },
    ]),
    AuthModule,
    FilesModule,
  ],
  controllers: [PostsController],
  providers: [
    PostsService,
    AtlasPostSearchStrategy,
    RegexPostSearchStrategy,
    {
      provide: POST_SEARCH_STRATEGY,
      inject: [
        ConfigService,
        AtlasPostSearchStrategy,
        RegexPostSearchStrategy,
      ],
      useFactory: (
        configService: ConfigService,
        atlasStrategy: AtlasPostSearchStrategy,
        regexStrategy: RegexPostSearchStrategy,
      ) => {
        const strategy = configService.get<string>('POST_SEARCH_STRATEGY');
        return strategy === 'atlas' ? atlasStrategy : regexStrategy;
      },
    },
  ],
})
export class PostsModule {}
