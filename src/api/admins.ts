import apiClient from './client';
import type { AdminResponse, PaginationParams } from '@/types/api';

export const listAdmins = async (params?: PaginationParams): Promise<AdminResponse[]> => {
  const res = await apiClient.get<AdminResponse[]>('/api/v1/admins/', { params });
  return res.data;
};

export const getAdmin = async (id: string): Promise<AdminResponse> => {
  const res = await apiClient.get<AdminResponse>(`/api/v1/admins/${id}`);
  return res.data;
};

export const deleteAdmin = async (id: string): Promise<void> => {
  await apiClient.delete(`/api/v1/admins/${id}`);
};