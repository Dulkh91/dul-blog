import { atom } from 'nanostores';

export interface Post {
  id: string;
  title: string;
  excerpt: string | null;
  slug: string;
  author: { name: string } | null;
  category: { name: string; slug: string } | null;
  createdAt: string | Date;
}

interface PostResponse {
  posts?: Post[];
  error?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface FetchPostsOptions {
  baseUrl: string | URL;
  page?: number;
  limit?: number;
  query?: string;
  category?: string;
  tag?: string;
}

export const posts = atom<Post[]>([]);
export const totalPages = atom(1);
export const loading = atom(false);
export const error = atom('');

export function setInitialPosts(
  initialPosts: Post[],
  initialTotalPages: number,
) {
  posts.set(initialPosts);
  totalPages.set(initialTotalPages);
}

export async function fetchPosts({
  baseUrl,
  page = 1,
  limit = 6,
  query = '',
  category = '',
  tag = '',
}: FetchPostsOptions) {
  loading.set(true);
  error.set('');

  try {
    const url = new URL('/api/posts/posts', baseUrl);
    url.searchParams.set('page', String(page));
    url.searchParams.set('limit', String(limit));

    if (query) url.searchParams.set('q', query);
    if (category) url.searchParams.set('category', category);
    if (tag) url.searchParams.set('tag', tag);

    const response = await fetch(url);
    const result = (await response.json()) as PostResponse;

    if (!response.ok) {
      throw new Error(result.error || `Failed to fetch ${response.status}`);
    }

    posts.set(result.posts ?? []);
    totalPages.set(result.pagination?.totalPages ?? 1);
    return result;
  } catch (cause) {
    console.error('Failed to fetch posts:', cause);
    const message = cause instanceof Error ? cause.message : 'Failed to fetch posts';
    error.set(message);
    throw new Error(message);
  } finally {
    loading.set(false);
  }
}
