import userEvent from '@testing-library/user-event';

import { App } from './App';
import { useCartStore } from './cart/useCartStore';
import { useProductsStore } from './products/useProductsStore';
import { renderWithProviders, screen } from './test-utils';

const mockProducts = [
  {
    id: 1,
    title: 'Product 1',
    price: 100,
    description: 'Description 1',
    category: 'category',
    image: 'image-1.jpg',
    rating: { rate: 4.5, count: 10 },
  },
  {
    id: 2,
    title: 'Product 2',
    price: 200,
    description: 'Description 2',
    category: 'category',
    image: 'image-2.jpg',
    rating: { rate: 4.8, count: 20 },
  },
];

describe('App', () => {
  beforeEach(() => {
    useProductsStore.setState({ products: mockProducts });
    useCartStore.setState({ items: [] });
    useCartStore.persist.clearStorage();
    localStorage.clear();
    delete document.documentElement.dataset.theme;
  });

  it('рендерит Header с кнопкой переключения темы и меняет тему по клику', async () => {
    const user = userEvent.setup();
    renderWithProviders(<App />);

    const toggleButton = screen.getByRole('button', {
      name: /Dark mode/iu,
    });
    expect(toggleButton).toBeInTheDocument();

    await user.click(toggleButton);

    expect(screen.getByRole('button', { name: /Light mode/iu })).toBeInTheDocument();
  });

  it('рендерит Header, ProductsList и CartFlyout', () => {
    renderWithProviders(<App />);

    expect(screen.getByRole('button', { name: /Dark mode/iu })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.getByTestId('cart-flyout')).toBeInTheDocument();
    expect(screen.getByText('Cart is empty')).toBeInTheDocument();
  });

  it('добавление товара обновляет CartBadge и CartFlyout', async () => {
    const user = userEvent.setup();
    renderWithProviders(<App />);

    await user.click(screen.getAllByRole('button', { name: /add to cart/iu })[0]);

    expect(screen.getByTestId('cart-count')).toHaveTextContent('1');
    expect(screen.getByText('Cart (1 item)')).toBeInTheDocument();
    expect(screen.getByTestId('cart-total')).toHaveTextContent('Total: $100.00');
  });
});
