import axiosInstance from './axiosInstance';
import type { AuthUser, LoginCredentials } from '@/types';

export async function loginUser(credentials: LoginCredentials): Promise<AuthUser> {
  const { data } = await axiosInstance.post('/auth/login', {
    ...credentials,
    expiresInMins: 60,
  });
  return data;
}
