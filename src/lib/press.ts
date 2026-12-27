import type { CollectionEntry } from 'astro:content';
type Post = CollectionEntry<'press'>;
/** Newest first; undated drafts last. */
export const sortPosts = (posts: Post[]) => [...posts].sort((a, b) => (b.data.date?.getTime() ?? 0) - (a.data.date?.getTime() ?? 0));
