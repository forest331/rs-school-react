import {
  useCartStore,
  selectTotal,
  selectCount,
  selectItemQuantity,
  type CartItem,
} from './useCartStore';

interface PersistedCart {
  state: { items: CartItem[] };
  version: number;
}

const mockProduct1 = { id: 1, title: 'Кроссовки', price: 5000 };
const mockProduct2 = { id: 2, title: 'Футболка', price: 1500 };

describe('useCartStore', () => {
  beforeEach(() => {
    localStorage.clear();
    useCartStore.setState({ items: [] });
  });

  describe('addItem', () => {
    it('добавляет новый товар с quantity = 1', () => {
      useCartStore.getState().addItem(mockProduct1);

      const { items } = useCartStore.getState();
      expect(items).toHaveLength(1);
      expect(items[0]).toEqual({ ...mockProduct1, quantity: 1 });
    });

    it('увеличивает quantity при добавлении дубля', () => {
      useCartStore.getState().addItem(mockProduct1);
      useCartStore.getState().addItem(mockProduct1);

      const { items } = useCartStore.getState();
      expect(items).toHaveLength(1);
      expect(items[0].quantity).toBe(2);
    });
  });

  describe('removeItem', () => {
    it('удаляет товар из корзины по id', () => {
      useCartStore.getState().addItem(mockProduct1);
      useCartStore.getState().addItem(mockProduct2);

      useCartStore.getState().removeItem(mockProduct1.id);

      const { items } = useCartStore.getState();
      expect(items).toHaveLength(1);
      expect(items[0].id).toBe(mockProduct2.id);
    });
  });

  describe('setQuantity', () => {
    it('устанавливает новое положительное количество товара', () => {
      useCartStore.getState().addItem(mockProduct1);
      useCartStore.getState().setQuantity(mockProduct1.id, 5);

      expect(useCartStore.getState().items[0].quantity).toBe(5);
    });

    it('удаляет товар, если передать quantity = 0', () => {
      useCartStore.getState().addItem(mockProduct1);
      useCartStore.getState().setQuantity(mockProduct1.id, 0);

      expect(useCartStore.getState().items).toHaveLength(0);
    });

    it('удаляет товар, если передать отрицательное quantity', () => {
      useCartStore.getState().addItem(mockProduct1);
      useCartStore.getState().setQuantity(mockProduct1.id, -3);

      expect(useCartStore.getState().items).toHaveLength(0);
    });
  });

  describe('selectTotal', () => {
    it('корректно считает общую стоимость (один товар, несколько и с учетом quantity)', () => {
      expect(selectTotal(useCartStore.getState())).toBe(0);

      useCartStore.getState().addItem(mockProduct1);
      expect(selectTotal(useCartStore.getState())).toBe(5000);

      useCartStore.getState().addItem(mockProduct1);
      useCartStore.getState().addItem(mockProduct2);
      expect(selectTotal(useCartStore.getState())).toBe(11500);
    });
  });

  describe('selectCount', () => {
    it('считает сумму quantity всех товаров, а не количество позиций', () => {
      expect(selectCount(useCartStore.getState())).toBe(0);

      useCartStore.getState().addItem(mockProduct1);
      useCartStore.getState().addItem(mockProduct1);
      useCartStore.getState().addItem(mockProduct2);

      expect(selectCount(useCartStore.getState())).toBe(3);
    });
  });

  describe('selectItemQuantity', () => {
    it('возвращает количество товара, если он в корзине, и 0, если его нет', () => {
      expect(selectItemQuantity(useCartStore.getState(), mockProduct1.id)).toBe(0);

      useCartStore.getState().addItem(mockProduct1);
      useCartStore.getState().addItem(mockProduct1);

      expect(selectItemQuantity(useCartStore.getState(), mockProduct1.id)).toBe(2);
      expect(selectItemQuantity(useCartStore.getState(), 999)).toBe(0);
    });
  });

  describe('persist', () => {
    it('сохраняет в localStorage только items', () => {
      useCartStore.getState().addItem(mockProduct1);

      const rawStorage = localStorage.getItem('cart');
      expect(rawStorage).not.toBeNull();

      const parsed = JSON.parse(rawStorage!) as PersistedCart;
      expect(parsed.state.items).toEqual([{ ...mockProduct1, quantity: 1 }]);
      expect(Object.keys(parsed.state)).toEqual(['items']);
    });
  });

  describe('rehydrate', () => {
    it('восстанавливает состояние корзины из localStorage через persist.rehydrate()', async () => {
      const savedData: PersistedCart = {
        state: {
          items: [{ ...mockProduct2, quantity: 4 }],
        },
        version: 0,
      };

      localStorage.setItem('cart', JSON.stringify(savedData));

      await useCartStore.persist.rehydrate();

      const { items } = useCartStore.getState();
      expect(items).toHaveLength(1);
      expect(items[0]).toEqual({ ...mockProduct2, quantity: 4 });
    });
  });
});
