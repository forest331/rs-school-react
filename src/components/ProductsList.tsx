import { selectAllProducts, useProductsStore } from '../products/useProductsStore';
import { ProductCard } from './ProductCard';

export function ProductsList() {
  const products = useProductsStore(selectAllProducts);
  if (products.length === 0) {
    return;
  }
  return (
    <section className="products-list" data-testid="products-list">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </section>
  );
}
