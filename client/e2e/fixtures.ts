import { test as base, expect, type APIRequestContext } from '@playwright/test';
import { BlogList, CommentList } from './api/schemas/blog';
import { BlogPostPage } from './pages/blog-post.page';
import { HomePage } from './pages/home.page';

export const test = base.extend<{ api: APIRequestContext; homePage: HomePage; blogPostPage: BlogPostPage }>({
  api: async ({ playwright }, use) => {
    const api = await playwright.request.newContext({ baseURL: `${process.env.API_URL}/` });
    await use(api);
    await api.dispose();
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  blogPostPage: async ({ page }, use) => {
    await use(new BlogPostPage(page));
  },
});

export async function publishedPosts(api: APIRequestContext) {
  const response = await api.get('blog/all');
  expect(response.ok()).toBeTruthy();
  return BlogList.parse(await response.json()).blogs;
}

export async function postComments(api: APIRequestContext, blogId: string) {
  const response = await api.post('blog/comments', { data: { blogId } });
  expect(response.ok()).toBeTruthy();
  return CommentList.parse(await response.json()).comments;
}

export { expect };
