import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { ProductCard } from './ProductCard';
import { useCartStore } from '../cart/useCartStore';
import type { Product } from '../products/useProductsStore';

const mockProduct: Product = {
  id: 1,
  title: 'Test Backpack',
  price: 109.95,
  description: 'Your perfect pack for everyday use',
  category: "men's clothing",
  image: 'https://fakestoreapi.com',
  rating: {
    rate: 3.9,
    count: 120,
  },
};

describe('ProductCard', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] });
  });

  it('рендерит title, price, img с alt и кнопку добавления', () => {
    render(<ProductCard product={mockProduct} />);

    expect(screen.getByRole('heading', { name: mockProduct.title })).toBeInTheDocument();
    expect(screen.getByText('$109.95')).toBeInTheDocument();

    const image = screen.getByRole('img', { name: mockProduct.title });
    expect(image).toHaveAttribute('src', mockProduct.image);

    expect(screen.getByRole('button', { name: /add to cart/iu })).toBeInTheDocument();
  });

  it('форматирует целую цену с двумя знаками после запятой', () => {
    render(<ProductCard product={{ ...mockProduct, price: 695 }} />);

    expect(screen.getByText('$695.00')).toBeInTheDocument();
  });

  it('добавляет товар в стор при клике на кнопку (только id, title, price)', () => {
    render(<ProductCard product={mockProduct} />);

    const button = screen.getByRole('button', { name: /add to cart/iu });
    fireEvent.click(button);

    const items = useCartStore.getState().items;
    expect(items).toEqual([
      {
        id: mockProduct.id,
        title: mockProduct.title,
        price: mockProduct.price,
        quantity: 1,
      },
    ]);
  });

  it('показывает количество в корзине на кнопке при quantity > 0', () => {
    useCartStore.getState().addItem({
      id: mockProduct.id,
      title: mockProduct.title,
      price: mockProduct.price,
    });

    render(<ProductCard product={mockProduct} />);

    expect(screen.getByRole('button', { name: /1 in cart/iu })).toBeInTheDocument();
  });
});
