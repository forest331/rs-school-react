import { ThemeToggle } from '../theme/ThemeToggle';
import { CartBadge } from './CartBadge';

export function Header() {
  return (
    <header className="header">
      <h1>Store</h1>
      <div className="header__actions">
        <ThemeToggle />
        <CartBadge />
      </div>
    </header>
  );
}
