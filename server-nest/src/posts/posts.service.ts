import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as fs from 'fs';
import { Model } from 'mongoose';
import { Comment, CommentDocument } from '../comments/schemas/comment.schema';
import { User, UserDocument } from '../users/schemas/user.schema';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { Post, PostDocument } from './schemas/post.schema';

@Injectable()
export class PostsService {
  constructor(
    @InjectModel(Post.name) private readonly postModel: Model<PostDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Comment.name)
    private readonly commentModel: Model<CommentDocument>,
  ) {}

  private removeFileIfExists(filePath?: string | null): void {
    if (!filePath) return;
    fs.unlink(filePath, (err) => {
      if (err) {
        console.error('Failed to delete image:', err);
      }
    });
  }

  async getPosts(
    filter: { rubric?: string; creator?: string },
    limit?: string,
    page?: string,
  ) {
    const pageSize = limit ? parseInt(limit, 10) : 0;
    const pageNumber = page ? parseInt(page, 10) : 0;

    try {
      const query: Record<string, any> = {};
      if (filter.rubric) query.rubric = filter.rubric;
      if (filter.creator) query.creator = filter.creator;

      const posts = await this.postModel
        .find(query)
        .sort({ date: -1 })
        .limit(pageSize)
        .skip(pageSize * pageNumber)
        .exec();

      const totalCount = await this.postModel.countDocuments(query);

      let likesCount = 0;
      if (filter.creator) {
        for (const post of posts) {
          likesCount += post.likes?.size ?? 0;
        }
      }

      return { totalCount, posts, likesCount };
    } catch (err: any) {
      throw new HttpException(
        { message: err?.message || 'Failed to fetch posts' },
        HttpStatus.NOT_FOUND,
      );
    }
  }

  async getPopularPosts() {
    try {
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const popularPosts = await this.postModel
        .aggregate([
          { $match: { date: { $gte: thirtyDaysAgo } } },
          {
            $addFields: {
              likesCount: {
                $size: { $objectToArray: { $ifNull: ['$likes', {}] } },
              },
            },
          },
          { $sort: { likesCount: -1 } },
          { $limit: 5 },
        ])
        .exec();

      return popularPosts.map(({ _id, title, likes, image }) => ({
        _id,
        title,
        likes,
        image,
      }));
    } catch (err: any) {
      throw new HttpException(
        { message: err?.message || 'Failed to fetch popular posts' },
        HttpStatus.NOT_FOUND,
      );
    }
  }

  async getPostById(postId: string) {
    let post: PostDocument | null;
    try {
      post = await this.postModel.findById(postId).exec();
    } catch {
      throw new HttpException(
        { message: 'Something went wrong, could not find a post' },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    if (!post) {
      throw new HttpException(
        { message: 'Could not find post for provided id' },
        HttpStatus.NOT_FOUND,
      );
    }

    return post;
  }

  async searchPosts(searchQuery?: string) {
    try {
      if (!searchQuery) {
        return '';
      }

      const posts = await this.postModel
        .aggregate([
          {
            $search: {
              index: 'default',
              autocomplete: {
                query: searchQuery,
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

      if (posts.length === 0 && searchQuery.length > 2) {
        return 'Нічого не знайдено';
      }

      return posts;
    } catch {
      throw new HttpException(
        { error: 'Error with searching posts' },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async createPost(
    userId: string,
    dto: CreatePostDto,
    file?: Express.Multer.File,
  ) {
    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      this.removeFileIfExists(file?.path);
      throw new HttpException(
        { message: 'Could not find user for provided id' },
        HttpStatus.NOT_FOUND,
      );
    }

    const imagePath = file ? file.path.replace(/\\/g, '/') : undefined;

    const newPost = new this.postModel({
      title: dto.title,
      rubric: dto.rubric,
      description: dto.description,
      content: dto.content,
      image: imagePath,
      creator: userId,
      comments: [],
      likes: {},
      date: Date.now(),
    });

    try {
      await newPost.save();
      await this.userModel
        .findByIdAndUpdate(userId, { $push: { posts: newPost.id } })
        .exec();
    } catch (err) {
      this.removeFileIfExists(file?.path);
      throw new HttpException(
        { message: 'Creating post failed, please try again later', err },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    return newPost;
  }

  async updatePost(
    postId: string,
    userId: string,
    dto: UpdatePostDto,
    file?: Express.Multer.File,
  ) {
    let post: PostDocument | null;
    try {
      post = await this.postModel.findById(postId).exec();
    } catch (err) {
      this.removeFileIfExists(file?.path);
      throw new HttpException(
        { message: 'Something went wrong, could not find a post', err },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    if (!post) {
      this.removeFileIfExists(file?.path);
      throw new HttpException(
        { message: 'Could not find post for provided id' },
        HttpStatus.NOT_FOUND,
      );
    }

    if (post.creator.toString() !== userId) {
      this.removeFileIfExists(file?.path);
      throw new HttpException(
        { message: 'You are not allowed to edit this post' },
        HttpStatus.FORBIDDEN,
      );
    }

    if (file) {
      this.removeFileIfExists(post.image);
      post.image = file.path.replace(/\\/g, '/');
    }

    post.title = dto.title;
    post.rubric = dto.rubric;
    post.description = dto.description;
    post.content = dto.content;

    try {
      await post.save();
    } catch (err) {
      throw new HttpException(
        { message: 'Something went wrong, could not update a post', err },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    return post;
  }

  async updatePostLike(postId: string, userId: string) {
    let post: PostDocument | null;
    try {
      post = await this.postModel.findById(postId).exec();
    } catch {
      throw new HttpException(
        { message: 'Something went wrong, could not find a post' },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    if (!post) {
      throw new HttpException(
        { message: 'Could not find post for this id' },
        HttpStatus.NOT_FOUND,
      );
    }

    if (!post.likes) {
      post.likes = new Map<string, boolean>();
    }

    const isLiked = post.likes.get(userId);
    if (isLiked) {
      post.likes.delete(userId);
    } else {
      post.likes.set(userId, true);
    }

    try {
      await this.postModel
        .findByIdAndUpdate(postId, { likes: post.likes })
        .exec();
    } catch (err) {
      throw new HttpException(
        { message: 'Updating post likes failed, please try again later', err },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    const updatedPost = await this.postModel.findById(postId).exec();
    return { likes: updatedPost?.likes };
  }

  async deletePost(postId: string) {
    let post: PostDocument | null;
    try {
      post = await this.postModel.findById(postId).exec();
    } catch {
      throw new HttpException(
        { message: 'Something went wrong, could not find a post' },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    if (!post) {
      throw new HttpException(
        { message: 'Could not find post for this id' },
        HttpStatus.NOT_FOUND,
      );
    }

    await this.commentModel.deleteMany({ postId }).exec();
    await this.userModel
      .findByIdAndUpdate(post.creator, { $pull: { posts: postId } })
      .exec();

    this.removeFileIfExists(post.image);
    await this.postModel.findByIdAndDelete(postId).exec();

    return { message: 'Post deleted succesfully' };
  }
}
