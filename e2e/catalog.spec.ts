import { expect, test } from '@playwright/test';
import { mockApi } from './helpers';

test('pagination', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');
  await expect(page).toHaveURL(/page=1/u);
  await expect(page).not.toHaveURL(/search=/u);
  await expect(page.getByRole('heading', { name: 'Character Catalog' })).toBeVisible();
  await expect(page.getByText('Page 1 of 2')).toBeVisible();

  await expect(page.getByRole('link', { name: /Morty Smith/u })).toBeVisible();
  await expect(page.getByRole('link', { name: /Jerry Smith/u })).toBeVisible();

  const prevButton = page.getByRole('button', { name: 'Previous' });
  const nextButton = page.getByRole('button', { name: 'Next' });

  await expect(prevButton).toBeDisabled();
  await expect(nextButton).toBeEnabled();

  await nextButton.click();

  await expect(page).toHaveURL(/page=2/u);
  await expect(page).not.toHaveURL(/search=/u);
  await expect(page.getByText('Page 2 of 2')).toBeVisible();

  await expect(page.getByRole('link', { name: /Summer Smith/u })).toBeVisible();
  await expect(page.getByRole('link', { name: /Beth Smith/u })).toBeVisible();
  await expect(page.getByRole('link', { name: /Morty Smith/u })).toHaveCount(0);

  await expect(nextButton).toBeDisabled();
  await expect(prevButton).toBeEnabled();

  await prevButton.click();

  await expect(page).toHaveURL(/page=1/u);
  await expect(page).not.toHaveURL(/search=/u);
  await expect(page.getByText('Page 1 of 2')).toBeVisible();
  await expect(page.getByRole('link', { name: /Morty Smith/u })).toBeVisible();
});

test('character detail: opening from search, saving the query, and closing', async ({ page }) => {
  await mockApi(page);

  await page.goto('/?search=rick');

  await expect(page).toHaveURL(/search=rick/u);
  await expect(page).toHaveURL(/page=1/u);
  await expect(page.getByText('Page 1 of 1')).toBeVisible();

  const rickLink = page.getByRole('link', { name: /Rick Sanchez/u });
  await expect(rickLink).toBeVisible();

  await rickLink.click();

  await expect(page).toHaveURL(/\/character\/5/u);
  const currentUrl = new URL(page.url());
  expect(currentUrl.pathname).toBe('/character/5');
  expect(currentUrl.searchParams.get('search')).toBe('rick');
  expect(currentUrl.searchParams.get('page')).toBe('1');

  const closeButton = page.getByRole('button', { name: 'Close' });
  await expect(closeButton).toBeVisible();
  await expect(page.getByText('Status')).toBeVisible();
  await expect(page.getByText('Origin')).toBeVisible();
  await expect(page.getByText('Earth (C-137)')).toBeVisible();

  await expect(page.getByRole('navigation', { name: 'Pagination' })).toBeVisible();
  await expect(page.getByText('Page 1 of 1')).toBeVisible();

  await closeButton.click();

  await expect(page).toHaveURL(/search=rick/u);
  await expect(page).toHaveURL(/page=1/u);
  expect(new URL(page.url()).pathname).toBe('/');

  await expect(closeButton).toHaveCount(0);
  await expect(rickLink).toBeVisible();
});

test('character detail: direct URL access and closing', async ({ page }) => {
  await mockApi(page);

  await page.goto('/character/5');

  const closeButton = page.getByRole('button', { name: 'Close' });
  await expect(closeButton).toBeVisible();
  await expect(page.getByText('Earth (C-137)')).toBeVisible();
  await expect(page).toHaveURL(/page=1/u);

  await closeButton.click();

  await expect(closeButton).toHaveCount(0);
  await expect(page).toHaveURL(/page=1/u);
  expect(new URL(page.url()).pathname).toBe('/');
});

test('search: entering a query, filtering the list, and clearing', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');

  await expect(page).toHaveURL(/page=1/u);

  const searchInput = page.getByLabel('Search characters');
  const mortyLink = page.getByRole('link', { name: /Morty Smith/u });
  const rickLink = page.getByRole('link', { name: /Rick Sanchez/u });

  await searchInput.fill('rick');
  await searchInput.press('Enter');

  await expect(page).toHaveURL(/search=rick/u);
  await expect(page).toHaveURL(/page=1/u);

  await expect(rickLink).toBeVisible();
  await expect(mortyLink).toHaveCount(0);
  await expect(page.getByText('Page 1 of 1')).toBeVisible();

  await expect(page.getByRole('button', { name: 'Previous' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled();

  await searchInput.fill('');
  await searchInput.press('Enter');

  await expect(page).not.toHaveURL(/search=/u);
  await expect(page).toHaveURL(/page=1/u);

  await expect(mortyLink).toBeVisible();
  await expect(page.getByText('No characters found')).toHaveCount(0);
});

test('search: reset current page to the first page when performing a new search', async ({
  page,
}) => {
  await mockApi(page);

  await page.goto('/?page=2');
  await expect(page.getByRole('link', { name: /Summer Smith/u })).toBeVisible();
  await expect(page.getByRole('link', { name: /Beth Smith/u })).toBeVisible();

  const searchInput = page.getByLabel('Search characters');
  await searchInput.fill('rick');
  await searchInput.press('Enter');

  await expect(page).toHaveURL(/search=rick/u);
  await expect(page).toHaveURL(/page=1/u);
  await expect(page).not.toHaveURL(/page=2/u);

  await expect(page.getByText('Page 1 of 1')).toBeVisible();
  await expect(page.getByRole('link', { name: /Rick Sanchez/u })).toBeVisible();
});

test('search: empty result (404) preserves the query and hides pagination', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');

  const searchInput = page.getByLabel('Search characters');
  await searchInput.fill('xyzxyzxyz');
  await searchInput.press('Enter');

  await expect(page).toHaveURL(/search=xyzxyzxyz/u);
  await expect(page).toHaveURL(/page=1/u);

  await expect(page.getByText('No characters found')).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Pagination' })).toHaveCount(0);
  await expect(searchInput).toHaveValue('xyzxyzxyz');
});

test('pagination: redirect to the first page when a non-existent page is requested', async ({
  page,
}) => {
  await mockApi(page);

  await page.goto('/?page=3');

  await expect(page).toHaveURL(/page=1/u);
  await expect(page).not.toHaveURL(/page=3/u);

  await expect(page.getByRole('link', { name: /Morty Smith/u })).toBeVisible();
  await expect(page.getByRole('link', { name: /Jerry Smith/u })).toBeVisible();
  await expect(page.getByText('Page 1 of 2')).toBeVisible();
});

test('404: displaying an error page for a non-existent route and returning to the home page', async ({
  page,
}) => {
  await mockApi(page);

  await page.goto('/this-route-does-not-exist');

  await expect(page.getByRole('heading', { name: '404' })).toBeVisible();
  await expect(page.getByText('Page not found')).toBeVisible();

  const homeLink = page.getByRole('link', { name: 'Home' });
  await expect(homeLink).toBeVisible();

  await homeLink.click();

  await expect(page).toHaveURL(/page=1/u);
  await expect(page.getByRole('heading', { name: 'Character Catalog' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Morty Smith/u })).toBeVisible();
  await expect(page.getByRole('link', { name: /Jerry Smith/u })).toBeVisible();
});
