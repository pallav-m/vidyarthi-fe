import apiClient from './client';
import type {
  LoginRequest, Token,
  TeacherRegisterRequest, StudentRegisterRequest, AdminRegisterRequest,
  UserResponse, UserUpdateRequest,
} from '@/types/api';

export const login = async (data: LoginRequest): Promise<Token> => {
  const res = await apiClient.post<Token>('/api/v1/auth/login', data);
  return res.data;
};

export const registerTeacher = async (data: TeacherRegisterRequest): Promise<Token> => {
  const res = await apiClient.post<Token>('/api/v1/auth/register/teacher', data);
  return res.data;
};

export const registerStudent = async (data: StudentRegisterRequest): Promise<Token> => {
  const res = await apiClient.post<Token>('/api/v1/auth/register/student', data);
  return res.data;
};

export const registerAdmin = async (data: AdminRegisterRequest): Promise<Token> => {
  const res = await apiClient.post<Token>('/api/v1/auth/register/admin', data);
  return res.data;
};

export const getMe = async (): Promise<UserResponse> => {
  const res = await apiClient.get<UserResponse>('/api/v1/users/me');
  return res.data;
};

export const updateMe = async (data: UserUpdateRequest): Promise<UserResponse> => {
  const res = await apiClient.patch<UserResponse>('/api/v1/users/me', data);
  return res.data;
};