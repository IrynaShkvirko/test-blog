import { test, expect, publishedPosts, postComments } from '../../fixtures';

const CURRENT = 'Getting started with AI-assisted coding';
const DOCKER = 'A practical introduction to Docker for web developers';
const LEARNING = 'Learning new technology to boost your career in software';
const TYPESCRIPT = 'Why TypeScript is worth the learning curve';
const OLDEST = 'Understanding modern JavaScript frameworks in depth';

test('a Technology post lists the three newest other Technology posts, newest first',
  { annotation: { type: 'tc', description: 'SCRUM-14/TC-1.1' } },
  async ({ api, homePage, blogPostPage, page }) => {
    const postsBefore = await publishedPosts(api);
    const current = postsBefore.find((post) => post.title === CURRENT);
    expect(current, `seeded post "${CURRENT}"`).toBeDefined();
    const commentsBefore = await postComments(api, current!._id);

    await test.step('GIVEN Technology has the five seeded published posts, newest first', async () => {
      const technology = postsBefore
        .filter((post) => post.category === 'Technology')
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
      expect(technology.map((post) => post.title)).toEqual([CURRENT, DOCKER, LEARNING, TYPESCRIPT, OLDEST]);
      expect(technology.every((post) => post.isPublished)).toBe(true);
    });

    await test.step('WHEN the reader opens the post from the home page', async () => {
      await homePage.open();
      await homePage.openPost(CURRENT);
    });

    await test.step('THEN the post opens', async () => {
      await expect(page).toHaveURL(new RegExp(`/blog/${current!._id}$`));
      await expect(blogPostPage.title(CURRENT)).toBeVisible();
    });

    await test.step('WHEN the reader scrolls to the end of the page', async () => {
      await page.keyboard.press('End');
      await blogPostPage.relatedHeading.scrollIntoViewIfNeeded();
    });

    await test.step('THEN "Related posts" is below the share buttons', async () => {
      await expect(blogPostPage.relatedHeading).toBeVisible();
      const share = await blogPostPage.lastShareButton.boundingBox();
      const heading = await blogPostPage.relatedHeading.boundingBox();
      expect(share).not.toBeNull();
      expect(heading).not.toBeNull();
      expect(heading!.y).toBeGreaterThanOrEqual(share!.y + share!.height);
    });

    await test.step('THEN exactly the three newest other Technology posts are shown, newest first', async () => {
      await expect(blogPostPage.relatedCardTitles).toHaveText([DOCKER, LEARNING, TYPESCRIPT]);
      await expect(blogPostPage.relatedCardTitle(OLDEST)).toHaveCount(0);
      await expect(blogPostPage.relatedCardTitle(CURRENT)).toHaveCount(0);
    });

    await test.step('THEN every badge says Technology and no post of another category is shown', async () => {
      await expect(blogPostPage.relatedBadge('Technology')).toHaveCount(3);
      for (const category of ['Startup', 'Lifestyle', 'Finance']) {
        await expect(blogPostPage.relatedBadge(category)).toHaveCount(0);
      }
      await expect(blogPostPage.relatedCardTitle('Personal budgeting basics for young professionals')).toHaveCount(0);
    });

    await test.step('THEN there is no "View all" or any other link under the cards', async () => {
      await expect(blogPostPage.relatedLinks).toHaveCount(0);
    });

    await test.step('THEN nothing changes in the stored data', async () => {
      expect(await publishedPosts(api)).toEqual(postsBefore);
      expect(await postComments(api, current!._id)).toEqual(commentsBefore);
    });
  });
