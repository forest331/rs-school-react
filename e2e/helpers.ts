import { Page, Route } from '@playwright/test';
import {
  RawApiResponse,
  mockCharactersById,
  mockListPage1,
  mockListPage2,
  mockSearchRick,
} from './fixtures';
import { CharacterDetail } from '../src/api/characters';

export interface MockApiOptions {
  pages?: Record<number, RawApiResponse>;
  search?: Record<string, RawApiResponse>;
  details?: Record<number, CharacterDetail>;
}

export async function fulfillJson(status: number, route: Route, body: unknown): Promise<void> {
  await route.fulfill({
    status,
    contentType: 'application/json',
    body: JSON.stringify(body),
  });
}

async function handleDetail(
  route: Route,
  id: number,
  details: Record<string, unknown>,
): Promise<void> {
  const character = details[id];
  if (character) {
    await fulfillJson(200, route, character);
  } else {
    await fulfillJson(404, route, { error: 'Character not found' });
  }
}

export async function mockApi(page: Page, options: MockApiOptions = {}): Promise<void> {
  const pages = options.pages ?? { 1: mockListPage1, 2: mockListPage2 };
  const search = options.search ?? { rick: mockSearchRick };
  const details = options.details ?? mockCharactersById;

  await page.route('**/rickandmortyapi.com/**', async (route) => {
    const url = new URL(route.request().url());
    const pathname = url.pathname;

    const detailMatch = pathname.match(/\/api\/character\/(\d+)$/u);
    if (detailMatch) {
      return handleDetail(route, Number(detailMatch[1]), details);
    }

    const isListEndpoint = /\/api\/character\/?$/u.test(pathname);
    if (isListEndpoint) {
      const name = url.searchParams.get('name');
      const pageParam = url.searchParams.get('page');

      if (name !== null) {
        const searchResult = search[name.toLowerCase()];
        if (searchResult) {
          await fulfillJson(200, route, searchResult);
        } else {
          await fulfillJson(404, route, { error: 'There is nothing here' });
        }
        return;
      }

      const pageNum = pageParam ? Number(pageParam) : 1;
      const pageResult = pages[pageNum];
      if (pageResult) {
        await fulfillJson(200, route, pageResult);
        return;
      }

      await fulfillJson(404, route, { error: 'There is nothing here' });
      return;
    }

    await route.continue();
  });
}
