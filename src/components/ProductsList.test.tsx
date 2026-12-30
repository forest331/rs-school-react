import { render, screen, act } from '@testing-library/react';
import { ProductsList } from './ProductsList';
import { useProductsStore } from '../products/useProductsStore';
import { useCartStore } from '../cart/useCartStore';
import type { Product } from '../products/useProductsStore';

const renderSpy = vi.fn();

vi.mock('./ProductCard', () => ({
  ProductCard: ({ product }: { product: Product }) => {
    renderSpy();
    return <article>{product.title}</article>;
  },
}));

const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Wireless Headphones',
    price: 99.99,
    description: 'Noise-cancelling over-ear headphones',
    category: 'electronics',
    image: 'https://example.com',
    rating: { rate: 4.5, count: 120 },
  },
  {
    id: 2,
    title: 'Mechanical Keyboard',
    price: 149.5,
    description: 'RGB backlit tactile keyboard',
    category: 'electronics',
    image: 'https://example.com',
    rating: { rate: 4.8, count: 85 },
  },
];

describe('ProductsList', () => {
  beforeEach(() => {
    renderSpy.mockClear();

    useProductsStore.setState({ products: mockProducts });
  });

  it('рендерит все товары из стора', () => {
    render(<ProductsList />);

    const articles = screen.getAllByRole('article');
    expect(articles).toHaveLength(mockProducts.length);

    mockProducts.forEach((product) => {
      expect(screen.getByText(product.title)).toBeInTheDocument();
    });
  });

  it('не перерисовывается при изменении состояния корзины', () => {
    render(<ProductsList />);
    expect(renderSpy).toHaveBeenCalledTimes(mockProducts.length);

    const { id, title, price } = mockProducts[0];

    act(() => {
      useCartStore.getState().addItem({ id, title, price });
    });

    expect(renderSpy).toHaveBeenCalledTimes(mockProducts.length);
  });
});
