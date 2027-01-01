import * as z from 'zod';

// No API spec (truth.api_spec = none): shapes from server/src/models and blogController.js.
export const Blog = z.strictObject({
  _id: z.string(),
  title: z.string(),
  subTitle: z.string().optional(),
  description: z.string(),
  category: z.string(),
  author: z.string(),
  authorName: z.string(),
  image: z.string(),
  isPublished: z.boolean(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  __v: z.number(),
});
export type Blog = z.infer<typeof Blog>;

export const BlogList = z.strictObject({ success: z.literal(true), count: z.number(), blogs: z.array(Blog) });

export const Comment = z.strictObject({
  _id: z.string(),
  blog: z.string(),
  name: z.string(),
  content: z.string(),
  isApproved: z.boolean(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  __v: z.number(),
});

export const CommentList = z.strictObject({ success: z.literal(true), count: z.number(), comments: z.array(Comment) });
