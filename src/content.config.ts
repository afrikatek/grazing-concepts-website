import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const journal = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/journal' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.enum([
      'Practice',
      'Monitoring',
      'Community',
      'Livestock',
      'Wildlife',
      'Markets',
    ]),
    author: z.string().default('Grazing Concepts'),
    heroImage: z.string(),
    heroAlt: z.string().default(''),
    readingTime: z.string(),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

export const collections = { journal };
