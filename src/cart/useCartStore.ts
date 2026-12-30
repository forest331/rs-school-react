import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  id: number;
  quantity: number;
  title: string;
  price: number;
}

export interface CartState {
  items: CartItem[];
  addItem: (product: Omit<CartItem, 'quantity'>) => void;
  removeItem: (productId: CartItem['id']) => void;
  setQuantity: (productId: CartItem['id'], quantity: number) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (product) =>
        set((state) => {
          const existingItem = state.items.find((item) => item.id === product.id);
          if (existingItem) {
            return {
              items: state.items.map((item) =>
                item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
              ),
            };
          }
          const newItem: CartItem = { ...product, quantity: 1 };
          return { items: [...state.items, newItem] };
        }),
      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),
      setQuantity: (id, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return { items: state.items.filter((item) => item.id !== id) };
          }
          return {
            items: state.items.map((item) => (item.id === id ? { ...item, quantity } : item)),
          };
        }),
    }),
    {
      name: 'cart',
      partialize: (state) => ({ items: state.items }),
    },
  ),
);

export const selectTotal = (state: CartState): number =>
  state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

export const selectCount = (state: CartState): number =>
  state.items.reduce((count, item) => count + item.quantity, 0);

export const selectItemQuantity = (state: CartState, productId: CartItem['id']): number => {
  const item = state.items.find((i) => i.id === productId);
  return item ? item.quantity : 0;
};
