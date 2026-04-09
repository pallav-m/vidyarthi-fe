import apiClient from './client';
import type {
  AssessmentResponse, AssessmentCreateRequest, AssessmentUpdateRequest,
  QuestionResponse, QuestionCreateRequest,
  AssessmentSubmissionResponse, SubmissionAnswerInput,
} from '@/types/api';

export const listAssessments = async (params?: {
  section_id?: string; subject_id?: string; published_only?: boolean;
}) =>
  (await apiClient.get<AssessmentResponse[]>('/api/v1/assessments/', { params })).data;

export const getAssessment = async (id: string) =>
  (await apiClient.get<AssessmentResponse>(`/api/v1/assessments/${id}`)).data;

export const createAssessment = async (data: AssessmentCreateRequest) =>
  (await apiClient.post<AssessmentResponse>('/api/v1/assessments/', data)).data;

export const updateAssessment = async (id: string, data: AssessmentUpdateRequest) =>
  (await apiClient.patch<AssessmentResponse>(`/api/v1/assessments/${id}`, data)).data;

export const deleteAssessment = async (id: string) =>
  apiClient.delete(`/api/v1/assessments/${id}`);

export const publishAssessment = async (id: string) =>
  (await apiClient.post<AssessmentResponse>(`/api/v1/assessments/${id}/publish`)).data;

export const addQuestion = async (assessmentId: string, data: QuestionCreateRequest) =>
  (await apiClient.post<QuestionResponse>(`/api/v1/assessments/${assessmentId}/questions`, data)).data;

export const listQuestions = async (assessmentId: string) =>
  (await apiClient.get<QuestionResponse[]>(`/api/v1/assessments/${assessmentId}/questions`)).data;

export const updateQuestion = async (assessmentId: string, questionId: string, data: Partial<QuestionCreateRequest>) =>
  (await apiClient.patch<QuestionResponse>(`/api/v1/assessments/${assessmentId}/questions/${questionId}`, data)).data;

export const deleteQuestion = async (assessmentId: string, questionId: string) =>
  apiClient.delete(`/api/v1/assessments/${assessmentId}/questions/${questionId}`);

export const submitAssessment = async (assessmentId: string, answers: SubmissionAnswerInput[]) =>
  (await apiClient.post<AssessmentSubmissionResponse>(`/api/v1/assessments/${assessmentId}/submit`, { answers })).data;

export const listSubmissions = async (assessmentId: string) =>
  (await apiClient.get<AssessmentSubmissionResponse[]>(`/api/v1/assessments/${assessmentId}/submissions`)).data;

export const getSubmission = async (assessmentId: string, submissionId: string) =>
  (await apiClient.get<AssessmentSubmissionResponse>(`/api/v1/assessments/${assessmentId}/submissions/${submissionId}`)).data;

export const gradeSubmission = async (
  assessmentId: string,
  submissionId: string,
  grades: { answer_id: string; score: number; feedback?: string }[]
) =>
  (await apiClient.post<AssessmentSubmissionResponse>(
    `/api/v1/assessments/${assessmentId}/submissions/${submissionId}/grade`,
    { grades }
  )).data;