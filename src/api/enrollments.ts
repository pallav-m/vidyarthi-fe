import apiClient from './client';
import type {
  StudentEnrollmentResponse, StudentEnrollmentCreateRequest, StudentEnrollmentUpdateRequest,
  EnrolledStudentResponse,
  TeacherAssignmentResponse, TeacherAssignmentCreateRequest, TeacherAssignmentUpdateRequest,
} from '@/types/api';

// Student Enrollments
export const listEnrollments = async (params?: {
  section_id?: string; student_id?: string; academic_year_id?: string;
}) =>
  (await apiClient.get<StudentEnrollmentResponse[]>('/api/v1/enrollments/', { params })).data;

export const enrollStudent = async (data: StudentEnrollmentCreateRequest) =>
  (await apiClient.post<StudentEnrollmentResponse>('/api/v1/enrollments/', data)).data;

export const updateEnrollment = async (id: string, data: StudentEnrollmentUpdateRequest) =>
  (await apiClient.patch<StudentEnrollmentResponse>(`/api/v1/enrollments/${id}`, data)).data;

export const deleteEnrollment = async (id: string) =>
  apiClient.delete(`/api/v1/enrollments/${id}`);

export const getSectionRoster = async (sectionId: string, name?: string) =>
  (await apiClient.get<EnrolledStudentResponse[]>(`/api/v1/sections/${sectionId}/students`, {
    params: name ? { name } : undefined,
  })).data;

// Teacher Assignments
export const listTeacherAssignments = async (params?: {
  section_id?: string; teacher_id?: string; academic_year_id?: string;
}) =>
  (await apiClient.get<TeacherAssignmentResponse[]>('/api/v1/teacher-assignments/', { params })).data;

export const assignTeacher = async (data: TeacherAssignmentCreateRequest) =>
  (await apiClient.post<TeacherAssignmentResponse>('/api/v1/teacher-assignments/', data)).data;

export const updateTeacherAssignment = async (id: string, data: TeacherAssignmentUpdateRequest) =>
  (await apiClient.patch<TeacherAssignmentResponse>(`/api/v1/teacher-assignments/${id}`, data)).data;

export const unassignTeacher = async (id: string) =>
  apiClient.delete(`/api/v1/teacher-assignments/${id}`);