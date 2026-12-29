import { selectCount, useCartStore } from '../cart/useCartStore';

export function CartBadge() {
  const count = useCartStore(selectCount);
  if (!count) {
    return null;
  }
  return (
    <output data-testid="cart-count" aria-label={`Items in cart: ${count}`}>
      {count}
    </output>
  );
}
