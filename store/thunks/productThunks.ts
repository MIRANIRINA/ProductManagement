import { createAsyncThunk } from '@reduxjs/toolkit';
import type { Product, CreateProductInput, UpdateProductInput } from '@/types';

interface FetchProductsParams {
  token: string;
  query?: string;
  userOnly?: boolean;
}

interface CreateProductParams {
  token: string;
  data: CreateProductInput;
}

interface UpdateProductParams {
  token: string;
  id: string;
  data: UpdateProductInput;
}

interface DeleteProductParams {
  token: string;
  id: string;
}

export const fetchProducts = createAsyncThunk<Product[], FetchProductsParams>(
  'products/fetchProducts',
  async ({ token, query, userOnly }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (query) params.append('q', query);
      if (userOnly) params.append('userOnly', 'true');

      const response = await fetch(`/api/products?${params.toString()}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        return rejectWithValue(data.error || 'Failed to fetch products');
      }

      return data.data || [];
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch products');
    }
  }
);

export const fetchProductById = createAsyncThunk<Product, { token: string; id: string }>(
  'products/fetchById',
  async ({ token, id }, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/products/${id}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        return rejectWithValue(data.error || 'Failed to fetch product');
      }

      return data.data;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch product');
    }
  }
);

export const createProduct = createAsyncThunk<Product, CreateProductParams>(
  'products/create',
  async ({ token, data }, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      const responseData = await response.json();

      if (!response.ok) {
        return rejectWithValue(responseData.error || 'Failed to create product');
      }

      return responseData.data;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to create product');
    }
  }
);

export const updateProduct = createAsyncThunk<Product, UpdateProductParams>(
  'products/update',
  async ({ token, id, data }, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      const responseData = await response.json();

      if (!response.ok) {
        return rejectWithValue(responseData.error || 'Failed to update product');
      }

      return responseData.data;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to update product');
    }
  }
);

export const deleteProduct = createAsyncThunk<void, DeleteProductParams>(
  'products/delete',
  async ({ token, id }, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        return rejectWithValue(data.error || 'Failed to delete product');
      }
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to delete product');
    }
  }
);
