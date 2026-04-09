import apiClient from './client';
import type {
  AcademicYearResponse, AcademicYearCreateRequest, AcademicYearUpdateRequest,
  GradeResponse, GradeCreateRequest, GradeUpdateRequest,
  SectionResponse, SectionDetailResponse, SectionCreateRequest, SectionUpdateRequest,
  SubjectResponse, SubjectCreateRequest, SubjectUpdateRequest,
  TopicResponse, TopicCreateRequest, TopicUpdateRequest,
  PaginationParams,
} from '@/types/api';

// Academic Years
export const listAcademicYears = async (p?: PaginationParams) =>
  (await apiClient.get<AcademicYearResponse[]>('/api/v1/academic-years/', { params: p })).data;

export const createAcademicYear = async (data: AcademicYearCreateRequest) =>
  (await apiClient.post<AcademicYearResponse>('/api/v1/academic-years/', data)).data;

export const updateAcademicYear = async (id: string, data: AcademicYearUpdateRequest) =>
  (await apiClient.patch<AcademicYearResponse>(`/api/v1/academic-years/${id}`, data)).data;

export const deleteAcademicYear = async (id: string) =>
  apiClient.delete(`/api/v1/academic-years/${id}`);

// Grades
export const listGrades = async () =>
  (await apiClient.get<GradeResponse[]>('/api/v1/grades/')).data;

export const createGrade = async (data: GradeCreateRequest) =>
  (await apiClient.post<GradeResponse>('/api/v1/grades/', data)).data;

export const updateGrade = async (id: string, data: GradeUpdateRequest) =>
  (await apiClient.patch<GradeResponse>(`/api/v1/grades/${id}`, data)).data;

export const deleteGrade = async (id: string) =>
  apiClient.delete(`/api/v1/grades/${id}`);

// Sections
export const listSections = async (params?: { academic_year_id?: string; grade_id?: string }) =>
  (await apiClient.get<SectionResponse[]>('/api/v1/sections/', { params })).data;

export const getSection = async (id: string) =>
  (await apiClient.get<SectionDetailResponse>(`/api/v1/sections/${id}`)).data;

export const createSection = async (data: SectionCreateRequest) =>
  (await apiClient.post<SectionResponse>('/api/v1/sections/', data)).data;

export const updateSection = async (id: string, data: SectionUpdateRequest) =>
  (await apiClient.patch<SectionResponse>(`/api/v1/sections/${id}`, data)).data;

export const deleteSection = async (id: string) =>
  apiClient.delete(`/api/v1/sections/${id}`);

// Subjects
export const listSubjects = async () =>
  (await apiClient.get<SubjectResponse[]>('/api/v1/subjects/')).data;

export const createSubject = async (data: SubjectCreateRequest) =>
  (await apiClient.post<SubjectResponse>('/api/v1/subjects/', data)).data;

export const updateSubject = async (id: string, data: SubjectUpdateRequest) =>
  (await apiClient.patch<SubjectResponse>(`/api/v1/subjects/${id}`, data)).data;

export const deleteSubject = async (id: string) =>
  apiClient.delete(`/api/v1/subjects/${id}`);

// Topics
export const listTopics = async (subject_id: string) =>
  (await apiClient.get<TopicResponse[]>('/api/v1/topics/', { params: { subject_id } })).data;

export const createTopic = async (data: TopicCreateRequest) =>
  (await apiClient.post<TopicResponse>('/api/v1/topics/', data)).data;

export const updateTopic = async (id: string, data: TopicUpdateRequest) =>
  (await apiClient.patch<TopicResponse>(`/api/v1/topics/${id}`, data)).data;

export const deleteTopic = async (id: string) =>
  apiClient.delete(`/api/v1/topics/${id}`);