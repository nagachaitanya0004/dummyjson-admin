import axiosInstance from './axiosInstance';
import type { User, PaginatedResponse } from '@/types';

export async function getUsers(limit = 10, skip = 0): Promise<PaginatedResponse<User>> {
  const { data } = await axiosInstance.get(`/users?limit=${limit}&skip=${skip}`);
  return data;
}

export async function searchUsers(query: string, limit = 10, skip = 0): Promise<PaginatedResponse<User>> {
  const { data } = await axiosInstance.get(`/users/search?q=${encodeURIComponent(query)}&limit=${limit}&skip=${skip}`);
  return data;
}

export async function getUserById(id: number): Promise<User> {
  const { data } = await axiosInstance.get(`/users/${id}`);
  return data;
}
