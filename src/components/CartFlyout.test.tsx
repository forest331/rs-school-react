import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CartFlyout } from './CartFlyout';
import { useCartStore } from '../cart/useCartStore';

const mockProducts = [
  { id: 1, title: 'Wireless Headphones', price: 99.99 },
  { id: 2, title: 'Mechanical Keyboard', price: 149.5 },
];

describe('CartFlyout', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] });
    useCartStore.persist.clearStorage();
    localStorage.clear();
  });

  it('отображает empty state при пустой корзине', () => {
    render(<CartFlyout />);

    expect(screen.getByText('Cart is empty')).toBeInTheDocument();
    expect(screen.queryByTestId('cart-total')).not.toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('отображает один товар с корректным заголовком, количеством и total', () => {
    useCartStore.getState().addItem(mockProducts[0]);

    render(<CartFlyout />);

    expect(screen.getByText('Cart (1 item)')).toBeInTheDocument();
    expect(screen.getByText('Wireless Headphones')).toBeInTheDocument();
    expect(screen.getByText('×1')).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: 'Decrease quantity for Wireless Headphones (−)',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: 'Increase quantity for Wireless Headphones (+)',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: 'Remove Wireless Headphones from cart',
      }),
    ).toBeInTheDocument();

    expect(screen.getByTestId('cart-total')).toHaveTextContent('Total: $99.99');
  });

  it('увеличивает quantity и удваивает total при клике на +', async () => {
    const user = userEvent.setup();
    useCartStore.getState().addItem(mockProducts[0]);

    render(<CartFlyout />);

    await user.click(
      screen.getByRole('button', {
        name: 'Increase quantity for Wireless Headphones (+)',
      }),
    );

    expect(useCartStore.getState().items[0].quantity).toBe(2);
    expect(screen.getByText('Cart (2 items)')).toBeInTheDocument();
    expect(screen.getByText('×2')).toBeInTheDocument();
    expect(screen.getByTestId('cart-total')).toHaveTextContent('Total: $199.98');
  });

  it('удаляет товар и возвращает empty state при клике на − при quantity 1', async () => {
    const user = userEvent.setup();
    useCartStore.getState().addItem(mockProducts[0]);

    render(<CartFlyout />);

    await user.click(
      screen.getByRole('button', {
        name: 'Decrease quantity for Wireless Headphones (−)',
      }),
    );

    expect(screen.getByText('Cart is empty')).toBeInTheDocument();
    expect(screen.queryByTestId('cart-total')).not.toBeInTheDocument();
  });

  it('удаляет товар и возвращает empty state при клике на Remove', async () => {
    const user = userEvent.setup();
    useCartStore.getState().addItem(mockProducts[0]);

    render(<CartFlyout />);

    await user.click(
      screen.getByRole('button', {
        name: 'Remove Wireless Headphones from cart',
      }),
    );

    expect(screen.getByText('Cart is empty')).toBeInTheDocument();
    expect(screen.queryByTestId('cart-total')).not.toBeInTheDocument();
  });

  it('при клике на + у одного товара не меняет quantity другого товара', async () => {
    const user = userEvent.setup();
    useCartStore.getState().addItem(mockProducts[0]);
    useCartStore.getState().addItem(mockProducts[1]);

    render(<CartFlyout />);

    await user.click(
      screen.getByRole('button', {
        name: 'Increase quantity for Wireless Headphones (+)',
      }),
    );

    const items = useCartStore.getState().items;
    expect(items.find((i) => i.id === 1)?.quantity).toBe(2);
    expect(items.find((i) => i.id === 2)?.quantity).toBe(1);
    expect(screen.getByText('Cart (3 items)')).toBeInTheDocument();
  });

  it('уменьшает quantity с 2 до 1 при клике на −, товар остаётся', async () => {
    const user = userEvent.setup();
    useCartStore.getState().addItem(mockProducts[0]);
    useCartStore.getState().addItem(mockProducts[0]);

    render(<CartFlyout />);

    await user.click(
      screen.getByRole('button', {
        name: 'Decrease quantity for Wireless Headphones (−)',
      }),
    );

    expect(useCartStore.getState().items[0].quantity).toBe(1);
    expect(screen.getByText('Cart (1 item)')).toBeInTheDocument();
    expect(screen.getByText('×1')).toBeInTheDocument();
    expect(screen.getByTestId('cart-total')).toHaveTextContent('Total: $99.99');
  });
});
