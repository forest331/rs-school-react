import { create } from 'zustand';

import productsJson from '../data/products.json';

export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: { rate: number; count: number };
}

export interface ProductsState {
  products: Product[];
  setProducts: (products: Product[]) => void;
}

export const useProductsStore = create<ProductsState>()((set) => ({
  products: productsJson,
  setProducts: (products) => set({ products }),
}));

export const selectAllProducts = (state: ProductsState): Product[] => {
  return state.products;
};
