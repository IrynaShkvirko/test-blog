import type { Locator, Page } from '@playwright/test';

export class HomePage {
  constructor(private readonly page: Page) {}

  postTitle(title: string): Locator {
    return this.page.getByRole('heading', { name: title, exact: true });
  }

  async open(): Promise<void> {
    await this.page.goto('/');
  }

  async openPost(title: string): Promise<void> {
    await this.postTitle(title).click();
  }
}
