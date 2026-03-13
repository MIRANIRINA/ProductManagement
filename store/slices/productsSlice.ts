import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { Product } from '@/types';

interface ProductsState {
  items: Product[];
  current: Product | null;
  loading: boolean;
  error: string | null;
  searchQuery: string;
}

const initialState: ProductsState = {
  items: [],
  current: null,
  loading: false,
  error: null,
  searchQuery: '',
};

export const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setProducts: (state, action: PayloadAction<Product[]>) => {
      state.items = action.payload;
      state.error = null;
      state.loading = false;
    },
    setCurrentProduct: (state, action: PayloadAction<Product | null>) => {
      state.current = action.payload;
    },
    addProduct: (state, action: PayloadAction<Product>) => {
      state.items.push(action.payload);
    },
    updateProductInList: (state, action: PayloadAction<Product>) => {
      const index = state.items.findIndex(p => p.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = action.payload;
      }
      if (state.current?.id === action.payload.id) {
        state.current = action.payload;
      }
    },
    removeProduct: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(p => p.id !== action.payload);
      if (state.current?.id === action.payload) {
        state.current = null;
      }
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearCurrent: (state) => {
      state.current = null;
    },
  },
});

export const {
  setLoading,
  setError,
  setProducts,
  setCurrentProduct,
  addProduct,
  updateProductInList,
  removeProduct,
  setSearchQuery,
  clearError,
  clearCurrent,
} = productsSlice.actions;

export default productsSlice.reducer;
