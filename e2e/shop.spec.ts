import { expect, test } from '@playwright/test';

test.describe('Shop E2E', () => {
  test.use({ colorScheme: 'light' });

  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      if (!window.sessionStorage.getItem('e2e-initialized')) {
        window.localStorage.clear();
        window.sessionStorage.setItem('e2e-initialized', '1');
      }
    });
    await page.goto('/');
  });

  test('Add to cart: добавление товара обновляет бейдж и flyout', async ({ page }) => {
    const firstCard = page.getByRole('article').first();
    const productTitle = (await firstCard.getByRole('heading').textContent())?.trim() ?? '';
    expect(productTitle).not.toBe('');

    await firstCard.getByRole('button', { name: /add to cart/iu }).click();

    await expect(page.getByTestId('cart-count')).toHaveText('1');

    const flyout = page.getByTestId('cart-flyout');
    await expect(flyout).toContainText('Cart (1 item)');
    await expect(flyout).toContainText(productTitle);
    await expect(page.getByTestId('cart-total')).toContainText('Total: $');
  });

  test('Change quantity: кнопки + и − меняют количество и пересчитывают total', async ({
    page,
  }) => {
    const firstCard = page.getByRole('article').first();
    const productTitle = (await firstCard.getByRole('heading').textContent())?.trim() ?? '';
    expect(productTitle).not.toBe('');

    await firstCard.getByRole('button', { name: /add to cart/iu }).click();

    const flyout = page.getByTestId('cart-flyout');
    const initialTotal = (await page.getByTestId('cart-total').textContent())?.trim() ?? '';
    expect(initialTotal).not.toBe('');

    await flyout
      .getByRole('button', {
        name: `Increase quantity for ${productTitle} (+)`,
      })
      .click();

    await expect(flyout).toContainText('Cart (2 items)');
    await expect(flyout).toContainText('×2');
    await expect(page.getByTestId('cart-total')).not.toHaveText(initialTotal);

    await flyout
      .getByRole('button', {
        name: `Decrease quantity for ${productTitle} (−)`,
      })
      .click();

    await expect(flyout).toContainText('Cart (1 item)');
    await expect(flyout).toContainText('×1');
    await expect(page.getByTestId('cart-total')).toHaveText(initialTotal);
  });

  test('Persist across reload: корзина сохраняется после перезагрузки страницы', async ({
    page,
  }) => {
    const firstCard = page.getByRole('article').first();
    const productTitle = (await firstCard.getByRole('heading').textContent())?.trim() ?? '';
    expect(productTitle).not.toBe('');

    await firstCard.getByRole('button', { name: /add to cart/iu }).click();
    await expect(page.getByTestId('cart-count')).toHaveText('1');

    await page.reload();

    await expect(page.getByTestId('cart-count')).toHaveText('1');
    const flyout = page.getByTestId('cart-flyout');
    await expect(flyout).toContainText('Cart (1 item)');
    await expect(flyout).toContainText(productTitle);
  });

  test('Theme toggle: переключение темы меняет data-theme на html', async ({ page }) => {
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'light');

    await page.getByRole('button', { name: /Dark mode/iu }).click();
    await expect(html).toHaveAttribute('data-theme', 'dark');

    await page.getByRole('button', { name: /Light mode/iu }).click();
    await expect(html).toHaveAttribute('data-theme', 'light');
  });
});
