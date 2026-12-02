import { create } from 'zustand';
import { Product, ProductCategory } from '../types';
import { products as initialProducts } from '../data/products';

interface ProductState {
  products: Product[];
  filteredProducts: Product[];
  selectedCategory: ProductCategory | 'All';
  searchQuery: string;
  loading: boolean;
  setProducts: (products: Product[]) => void;
  setSelectedCategory: (category: ProductCategory | 'All') => void;
  setSearchQuery: (query: string) => void;
  filterProducts: () => void;
  getProductById: (id: string) => Product | undefined;
}

export const useProductStore = create<ProductState>((set, get) => ({
  products: initialProducts,
  filteredProducts: initialProducts,
  selectedCategory: 'All',
  searchQuery: '',
  loading: false,

  setProducts: (products) => {
    set({ products });
    get().filterProducts();
  },

  setSelectedCategory: (selectedCategory) => {
    set({ selectedCategory });
    get().filterProducts();
  },

  setSearchQuery: (searchQuery) => {
    set({ searchQuery });
    get().filterProducts();
  },

  filterProducts: () => {
    const { products, selectedCategory, searchQuery } = get();
    let result = products;

    if (selectedCategory !== 'All') {
      result = result.filter((p) => p.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    set({ filteredProducts: result });
  },

  getProductById: (id: string) => {
    return get().products.find((p) => p.id === id);
  },
}));
