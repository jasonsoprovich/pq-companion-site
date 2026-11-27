import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const changelog = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/changelog" }),
  schema: z.object({
    version: z.string(),
    date: z.coerce.date(),
    headline: z.string().optional(),
    highlights: z.array(z.string()).optional(),
    fixes: z.array(z.string()).optional(),
  }),
});

// Synced from pq-companion/docs/help by scripts/sync-help.mjs; the same
// articles the app's built-in Help renders. Don't edit the copies here.
const help = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/help" }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    section: z.string(),
    order: z.number(),
    routes: z.array(z.string()).default([]),
    keywords: z.array(z.string()).default([]),
  }),
});

export const collections = { changelog, help };
