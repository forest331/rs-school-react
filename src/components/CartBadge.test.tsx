import { render, screen, act } from '@testing-library/react';

import { CartBadge } from './CartBadge';
import { useCartStore } from '../cart/useCartStore';

const mockProduct = {
  id: 1,
  title: 'Test Product',
  price: 100,
};

describe('CartBadge', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] });
  });

  it('показывает иконку без числа при пустой корзине', () => {
    render(<CartBadge />);

    expect(screen.getByRole('status', { name: 'Cart is empty' })).toBeInTheDocument();
    expect(screen.queryByTestId('cart-count')).not.toBeInTheDocument();
  });

  it('показывает количество товаров в корзине и обновляет его', () => {
    useCartStore.getState().addItem(mockProduct);
    render(<CartBadge />);

    expect(screen.getByRole('status', { name: 'Items in cart: 1' })).toHaveTextContent('1');

    act(() => {
      useCartStore.getState().addItem(mockProduct);
    });

    expect(screen.getByRole('status', { name: 'Items in cart: 2' })).toHaveTextContent('2');
  });
});
