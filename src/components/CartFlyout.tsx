import { selectCount, selectTotal, useCartStore, type CartItem } from '../cart/useCartStore';

function CartFlyoutItem({ item }: { item: CartItem }) {
  const setQuantity = useCartStore((store) => store.setQuantity);
  const removeItem = useCartStore((store) => store.removeItem);

  return (
    <li key={item.id}>
      <span>{item.title}</span>
      <span>×{item.quantity}</span>
      <span>${(item.price * item.quantity).toFixed(2)}</span>
      <button
        type="button"
        aria-label={`Decrease quantity for ${item.title} (−)`}
        onClick={() => setQuantity(item.id, item.quantity - 1)}
      >
        −
      </button>
      <button
        type="button"
        aria-label={`Increase quantity for ${item.title} (+)`}
        onClick={() => setQuantity(item.id, item.quantity + 1)}
      >
        +
      </button>
      <button
        type="button"
        aria-label={`Remove ${item.title} from cart`}
        onClick={() => removeItem(item.id)}
      >
        Remove
      </button>
    </li>
  );
}

export function CartFlyout() {
  const items = useCartStore((state) => state.items);
  const total = useCartStore(selectTotal);
  const count = useCartStore(selectCount);

  const itemLabel = count === 1 ? 'item' : 'items';
  const cartTitle = count === 0 ? 'Cart is empty' : `Cart (${count} ${itemLabel})`;

  return (
    <aside className="cart-flyout" data-testid="cart-flyout" aria-label="Shopping cart">
      <h2>{cartTitle}</h2>
      {count > 0 && (
        <>
          <ul>
            {items.map((item) => (
              <CartFlyoutItem key={item.id} item={item} />
            ))}
          </ul>
          <div data-testid="cart-total">Total: ${total.toFixed(2)}</div>
        </>
      )}
    </aside>
  );
}
