import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const categories = ['Corporate announcements', 'Press releases', 'Awards and recognition', 'Business milestones', 'Media coverage', 'Corporate publications'] as const;

const press = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/press' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    summary: z.string(),
    category: z.enum(categories),
    /** Omit when the date has not been confirmed; the article then shows "Date to be confirmed". */
    date: z.coerce.date().optional(),
    image: image(),
    imageAlt: z.string(),
    featured: z.boolean().default(false),
    /** Unapproved copy. Shown with a visible "Sample" label and kept out of search engines. */
    sample: z.boolean().default(true),
  }),
});

export const collections = { press };
