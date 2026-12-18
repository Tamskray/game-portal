export const POST_SEARCH_STRATEGY = 'POST_SEARCH_STRATEGY';

export interface PostSearchStrategy {
  search(query: string): Promise<any[]>;
}
