import axios from 'axios';

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8000' });

api.interceptors.request.use((config) => {
  const raw = localStorage.getItem('auth-storage');
  const token = raw ? JSON.parse(raw)?.state?.token : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── academic
export const getAcademicYears  = ()   => api.get('/api/v1/academic-years/').then(r => r.data);
export const getGrades         = ()   => api.get('/api/v1/grades/').then(r => r.data);
export const getSections       = (p?: object) => api.get('/api/v1/sections/', { params: p }).then(r => r.data);
export const getSubjects       = ()   => api.get('/api/v1/subjects/').then(r => r.data);
export const getTopics         = (subjectId: string) => api.get('/api/v1/topics/', { params: { subject_id: subjectId } }).then(r => r.data);

// ── people
export const getTeachers       = ()   => api.get('/api/v1/teachers/?limit=200').then(r => r.data);
export const getStudents       = ()   => api.get('/api/v1/students/?limit=200').then(r => r.data);
export const getAdmins         = ()   => api.get('/api/v1/admins/?limit=200').then(r => r.data);

// ── assessments
export const getAssessments    = (p?: object) => api.get('/api/v1/assessments/', { params: p }).then(r => r.data);
export const getEnrollments    = (p?: object) => api.get('/api/v1/enrollments/', { params: p }).then(r => r.data);
export const getAssignments    = (p?: object) => api.get('/api/v1/teacher-assignments/', { params: p }).then(r => r.data);

// Profile resolution
export const getMe = () => api.get('/api/v1/users/me').then(r => r.data);

export const getTeacherByUserId = (userId: string) =>
  api.get('/api/v1/teachers/', { params: { limit: 200 } })
    .then(r => r.data.find((t: any) => t.user.id === userId) ?? null);

export const getStudentByUserId = (userId: string) =>
  api.get('/api/v1/students/', { params: { limit: 200 } })
    .then(r => r.data.find((s: any) => s.user.id === userId) ?? null);

// Assessment mutations
export const createAssessment  = (data: object) => api.post('/api/v1/assessments/', data).then(r => r.data);
export const addQuestion       = (assessmentId: string, data: object) =>
  api.post(`/api/v1/assessments/${assessmentId}/questions`, data).then(r => r.data);
export const publishAssessment = (assessmentId: string) =>
  api.post(`/api/v1/assessments/${assessmentId}/publish`).then(r => r.data);
export const deleteAssessment  = (assessmentId: string) =>
  api.delete(`/api/v1/assessments/${assessmentId}`).then(r => r.data);

// Enrollment mutations
export const enrollStudent     = (data: object) => api.post('/api/v1/enrollments/', data).then(r => r.data);
export const deleteEnrollment  = (enrollmentId: string) =>
  api.delete(`/api/v1/enrollments/${enrollmentId}`).then(r => r.data);

// Teacher assignment mutations
export const assignTeacher     = (data: object) => api.post('/api/v1/teacher-assignments/', data).then(r => r.data);
export const deleteAssignment  = (assignmentId: string) =>
  api.delete(`/api/v1/teacher-assignments/${assignmentId}`).then(r => r.data);