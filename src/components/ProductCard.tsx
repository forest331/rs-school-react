import { selectItemQuantity, useCartStore } from '../cart/useCartStore';
import type { Product } from '../products/useProductsStore';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { id, title, image, price } = product;

  const quantity = useCartStore((state) => selectItemQuantity(state, product.id));

  const addItem = useCartStore((state) => state.addItem);

  const handleAddToCart = () => {
    addItem({
      id: id,
      title: title,
      price: price,
    });
  };

  const textBtn = quantity === 0 ? 'Add to cart' : `Add to cart (${quantity} in cart)`;

  return (
    <article className="product-card" data-testid="product-card">
      <img className="product-card__image" src={image} alt={title} />
      <h3 className="product-card__title">{title}</h3>
      <p className="product-card__price">${price.toFixed(2)}</p>
      <button
        className="product-card__button"
        type="button"
        data-testid="add-to-cart"
        onClick={handleAddToCart}
      >
        {textBtn}
      </button>
    </article>
  );
}
