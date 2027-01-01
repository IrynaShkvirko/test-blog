import type { Locator, Page } from '@playwright/test';

export class BlogPostPage {
  constructor(private readonly page: Page) {}

  title(title: string): Locator {
    return this.page.getByRole('heading', { name: title, exact: true });
  }

  get lastShareButton(): Locator {
    return this.page.getByRole('button', { name: 'Share on Google Plus', exact: true });
  }

  get relatedHeading(): Locator {
    return this.page.getByRole('heading', { name: 'Related posts', exact: true });
  }

  get relatedSection(): Locator {
    return this.page.getByRole('region', { name: 'Related posts', exact: true });
  }

  get relatedCardTitles(): Locator {
    return this.relatedSection.getByRole('heading', { level: 5 });
  }

  relatedCardTitle(title: string): Locator {
    return this.relatedSection.getByRole('heading', { level: 5, name: title, exact: true });
  }

  relatedBadge(category: string): Locator {
    return this.relatedSection.getByText(category, { exact: true });
  }

  get relatedLinks(): Locator {
    return this.relatedSection.getByRole('link');
  }
}
