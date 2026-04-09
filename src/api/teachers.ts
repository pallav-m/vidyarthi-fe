import apiClient from './client';
import type {
  TeacherResponse, TeacherUpdateRequest,
  TeacherAssignmentView, TeacherAssessmentView,
  PaginationParams,
} from '@/types/api';

export const listTeachers = async (params?: PaginationParams): Promise<TeacherResponse[]> => {
  const res = await apiClient.get<TeacherResponse[]>('/api/v1/teachers/', { params });
  return res.data;
};

export const getTeacher = async (id: string): Promise<TeacherResponse> => {
  const res = await apiClient.get<TeacherResponse>(`/api/v1/teachers/${id}`);
  return res.data;
};

export const updateTeacher = async (id: string, data: TeacherUpdateRequest): Promise<TeacherResponse> => {
  const res = await apiClient.patch<TeacherResponse>(`/api/v1/teachers/${id}`, data);
  return res.data;
};

export const deleteTeacher = async (id: string): Promise<void> => {
  await apiClient.delete(`/api/v1/teachers/${id}`);
};

export const getMyAssignments = async (): Promise<TeacherAssignmentView[]> => {
  const res = await apiClient.get<TeacherAssignmentView[]>('/api/v1/teachers/me/assignments');
  return res.data;
};

export const getMyAssessments = async (): Promise<TeacherAssessmentView[]> => {
  const res = await apiClient.get<TeacherAssessmentView[]>('/api/v1/teachers/me/assessments');
  return res.data;
};