import apiClient from './client';
import type {
  StudentResponse, StudentUpdateRequest,
  StudentEnrollmentView, StudentSubjectView,
  StudentAssessmentView, StudentPerformanceView,
  PaginationParams,
} from '@/types/api';

export const listStudents = async (params?: PaginationParams): Promise<StudentResponse[]> => {
  const res = await apiClient.get<StudentResponse[]>('/api/v1/students/', { params });
  return res.data;
};

export const getStudent = async (id: string): Promise<StudentResponse> => {
  const res = await apiClient.get<StudentResponse>(`/api/v1/students/${id}`);
  return res.data;
};

export const updateStudent = async (id: string, data: StudentUpdateRequest): Promise<StudentResponse> => {
  const res = await apiClient.patch<StudentResponse>(`/api/v1/students/${id}`, data);
  return res.data;
};

export const deleteStudent = async (id: string): Promise<void> => {
  await apiClient.delete(`/api/v1/students/${id}`);
};

export const getMyEnrollment = async (): Promise<StudentEnrollmentView> => {
  const res = await apiClient.get<StudentEnrollmentView>('/api/v1/students/me/enrollment');
  return res.data;
};

export const getMySubjects = async (): Promise<StudentSubjectView[]> => {
  const res = await apiClient.get<StudentSubjectView[]>('/api/v1/students/me/subjects');
  return res.data;
};

export const getMyAssessments = async (upcoming_only = false): Promise<StudentAssessmentView[]> => {
  const res = await apiClient.get<StudentAssessmentView[]>('/api/v1/students/me/assessments', {
    params: { upcoming_only },
  });
  return res.data;
};

export const getMyPerformance = async (): Promise<StudentPerformanceView[]> => {
  const res = await apiClient.get<StudentPerformanceView[]>('/api/v1/students/me/performance');
  return res.data;
};