import { CartFlyout } from './components/CartFlyout';
import { Header } from './components/Header';
import { ProductsList } from './components/ProductsList';

/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to build the
 * whole Mini-shop here — read docs/TASK.md, plan the approach with your assistant, and
 * build it in small, understood steps. Replace this component as you go, and
 * record each decision in CHANGELOG.md.
 */
export function App() {
  return (
    <>
      <Header />
      <main>
        <ProductsList />
      </main>
      <CartFlyout />
    </>
  );
}
