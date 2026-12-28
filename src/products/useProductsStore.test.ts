import productsJson from '../data/products.json';
import { selectAllProducts, useProductsStore, type Product } from './useProductsStore';

const makeProduct = (overrides: Partial<Product> = {}): Product => ({
  id: 1,
  title: 'Test product',
  price: 100,
  description: 'Test description',
  category: 'test',
  image: 'test.jpg',
  rating: { rate: 0, count: 0 },
  ...overrides,
});

describe('useProductsStore', () => {
  const initialState = useProductsStore.getState();

  beforeEach(() => {
    useProductsStore.setState(initialState, true);
  });

  it('изначально содержит товары из products.json', () => {
    const { products } = useProductsStore.getState();

    expect(products.length).toBeGreaterThan(0);
    expect(products).toEqual(productsJson);
  });

  it('setProducts заменяет массив целиком', () => {
    const p1 = makeProduct({ id: 1, title: 'Product 1', price: 100 });
    const p2 = makeProduct({ id: 2, title: 'Product 2', price: 200 });
    const p3 = makeProduct({ id: 3, title: 'Product 3', price: 300 });

    useProductsStore.getState().setProducts([p1, p2]);
    expect(useProductsStore.getState().products).toEqual([p1, p2]);

    useProductsStore.getState().setProducts([p3]);
    expect(useProductsStore.getState().products).toEqual([p3]);
  });

  it('selectAllProducts возвращает ту же ссылку на массив', () => {
    const state = useProductsStore.getState();

    expect(selectAllProducts(state)).toBe(state.products);
  });
});
