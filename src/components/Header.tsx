import { ThemeToggle } from '../theme/ThemeToggle';
import { CartBadge } from './CartBadge';

export function Header() {
  return (
    <header>
      <h1>Store</h1>
      <ThemeToggle />
      <CartBadge />
    </header>
  );
}
