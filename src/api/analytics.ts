import apiClient from './client';
import type { SchoolAnalytics, SectionBreakdownResponse } from '@/types/api';

export const getSchoolAnalytics = async (academic_year_id?: string): Promise<SchoolAnalytics> =>
  (await apiClient.get<SchoolAnalytics>('/api/v1/analytics/school', {
    params: academic_year_id ? { academic_year_id } : undefined,
  })).data;

export const getSectionBreakdown = async (sectionId: string): Promise<SectionBreakdownResponse> =>
  (await apiClient.get<SectionBreakdownResponse>(`/api/v1/sections/${sectionId}/breakdown`)).data;