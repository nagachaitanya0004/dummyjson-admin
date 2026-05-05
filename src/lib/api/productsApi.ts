import axiosInstance from './axiosInstance';
import type { Product, PaginatedResponse } from '@/types';

export async function getProducts(limit = 12, skip = 0): Promise<PaginatedResponse<Product>> {
  const { data } = await axiosInstance.get(`/products?limit=${limit}&skip=${skip}`);
  return data;
}

export async function searchProducts(query: string, limit = 12, skip = 0): Promise<PaginatedResponse<Product>> {
  const { data } = await axiosInstance.get(`/products/search?q=${encodeURIComponent(query)}&limit=${limit}&skip=${skip}`);
  return data;
}

export async function getProductById(id: number): Promise<Product> {
  const { data } = await axiosInstance.get(`/products/${id}`);
  return data;
}
