// src/types/api.ts

export type UserRole = 'admin' | 'teacher' | 'student';

export type QuestionType =
  | 'mcq'
  | 'short_answer'
  | 'long_answer'
  | 'true_false'
  | 'fill_in_blank';

export type SubmissionStatus = 'draft' | 'submitted' | 'graded';

// ─── Auth ────────────────────────────────────────────────────────────────────

export interface LoginRequest {
  email: string;
  password: string;
}

export interface Token {
  access_token: string;
  token_type: string;
}

export interface TeacherRegisterRequest {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  school_id: string;
  employee_id: string;
  qualification?: string;
  specialization?: string;
  joining_date?: string;
}

export interface StudentRegisterRequest {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  school_id: string;
  admission_number: string;
  date_of_birth?: string;
  parent_name?: string;
  parent_phone?: string;
  parent_email?: string;
}

export interface AdminRegisterRequest {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  school_id: string;
}

// ─── Users ───────────────────────────────────────────────────────────────────

export interface UserResponse {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  school_id: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserUpdateRequest {
  first_name?: string;
  last_name?: string;
  email?: string;
}

// ─── School ──────────────────────────────────────────────────────────────────

export interface SchoolResponse {
  id: string;
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  created_at: string;
}

export interface SchoolCreateRequest {
  name: string;
  address?: string;
  phone?: string;
  email?: string;
}

// ─── Teachers ────────────────────────────────────────────────────────────────

export interface TeacherResponse {
  id: string;
  user_id: string;
  user: UserResponse;
  employee_id: string;
  qualification?: string;
  specialization?: string;
  joining_date?: string;
  school_id: string;
}

export interface TeacherUpdateRequest {
  qualification?: string;
  specialization?: string;
  joining_date?: string;
}

// ─── Students ────────────────────────────────────────────────────────────────

export interface StudentResponse {
  id: string;
  user_id: string;
  user: UserResponse;
  admission_number: string;
  date_of_birth?: string;
  parent_name?: string;
  parent_phone?: string;
  parent_email?: string;
  school_id: string;
}

export interface StudentUpdateRequest {
  date_of_birth?: string;
  parent_name?: string;
  parent_phone?: string;
  parent_email?: string;
}

// ─── Admins ──────────────────────────────────────────────────────────────────

export interface AdminResponse {
  id: string;
  user_id: string;
  user: UserResponse;
  school_id: string;
}

// ─── Academic ────────────────────────────────────────────────────────────────

export interface AcademicYearResponse {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
  school_id: string;
}

export interface AcademicYearCreateRequest {
  name: string;
  start_date: string;
  end_date: string;
  is_active?: boolean;
  school_id: string;
}

export interface AcademicYearUpdateRequest {
  name?: string;
  start_date?: string;
  end_date?: string;
  is_active?: boolean;
}

export interface GradeResponse {
  id: string;
  name: string;
  numeric_value?: number;
  school_id: string;
}

export interface GradeCreateRequest {
  name: string;
  numeric_value?: number;
  school_id: string;
}

export interface GradeUpdateRequest {
  name?: string;
  numeric_value?: number;
}

export interface SectionResponse {
  id: string;
  name: string;
  grade_id: string;
  academic_year_id: string;
  max_students?: number;
  school_id: string;
}

export interface SectionDetailResponse extends SectionResponse {
  grade: GradeResponse;
  academic_year: AcademicYearResponse;
  enrolled_count: number;
}

export interface SectionCreateRequest {
  name: string;
  grade_id: string;
  academic_year_id: string;
  max_students?: number;
  school_id: string;
}

export interface SectionUpdateRequest {
  name?: string;
  max_students?: number;
}

export interface SubjectResponse {
  id: string;
  name: string;
  code: string;
  description?: string;
  school_id: string;
}

export interface SubjectCreateRequest {
  name: string;
  code: string;
  description?: string;
  school_id: string;
}

export interface SubjectUpdateRequest {
  name?: string;
  code?: string;
  description?: string;
}

export interface TopicResponse {
  id: string;
  name: string;
  description?: string;
  subject_id: string;
  order?: number;
}

export interface TopicCreateRequest {
  name: string;
  description?: string;
  subject_id: string;
  order?: number;
}

export interface TopicUpdateRequest {
  name?: string;
  description?: string;
  order?: number;
}

// ─── Enrollments ─────────────────────────────────────────────────────────────

export interface StudentEnrollmentResponse {
  id: string;
  student_id: string;
  section_id: string;
  academic_year_id: string;
  enrolled_at: string;
  student?: StudentResponse;
  section?: SectionResponse;
}

export interface StudentEnrollmentCreateRequest {
  student_id: string;
  section_id: string;
  academic_year_id: string;
}

export interface StudentEnrollmentUpdateRequest {
  section_id?: string;
  academic_year_id?: string;
}

export interface EnrolledStudentResponse {
  student_id: string;
  enrollment_id: string;
  first_name: string;
  last_name: string;
  email: string;
  admission_number: string;
}

export interface TeacherAssignmentResponse {
  id: string;
  teacher_id: string;
  section_id: string;
  subject_id: string;
  academic_year_id: string;
  is_class_teacher: boolean;
  teacher?: TeacherResponse;
  section?: SectionResponse;
  subject?: SubjectResponse;
}

export interface TeacherAssignmentCreateRequest {
  teacher_id: string;
  section_id: string;
  subject_id: string;
  academic_year_id: string;
  is_class_teacher?: boolean;
}

export interface TeacherAssignmentUpdateRequest {
  is_class_teacher?: boolean;
}

// ─── Assessments ─────────────────────────────────────────────────────────────

export interface AssessmentResponse {
  id: string;
  title: string;
  description?: string;
  section_id: string;
  subject_id: string;
  teacher_id: string;
  due_date?: string;
  max_score: number;
  is_published: boolean;
  ai_generated: boolean;
  created_at: string;
}

export interface AssessmentCreateRequest {
  title: string;
  description?: string;
  section_id: string;
  subject_id: string;
  due_date?: string;
  max_score: number;
}

export interface AssessmentUpdateRequest {
  title?: string;
  description?: string;
  due_date?: string;
  max_score?: number;
}

export interface AnswerOption {
  id: string;
  text: string;
  is_correct: boolean;
}

export interface QuestionResponse {
  id: string;
  assessment_id: string;
  question_text: string;
  question_type: QuestionType;
  marks: number;
  order: number;
  answer_options?: AnswerOption[];
  correct_answer?: string;
  topic_id?: string;
}

export interface QuestionCreateRequest {
  question_text: string;
  question_type: QuestionType;
  marks: number;
  order: number;
  answer_options?: Omit<AnswerOption, 'id'>[];
  correct_answer?: string;
  topic_id?: string;
}

export interface SubmissionAnswerInput {
  question_id: string;
  answer_text?: string;
  selected_option_id?: string;
}

export interface SubmissionAnswerResponse {
  id: string;
  question_id: string;
  answer_text?: string;
  selected_option_id?: string;
  is_correct?: boolean;
  score_awarded?: number;
  ai_feedback?: string;
  teacher_feedback?: string;
}

export interface AssessmentSubmissionResponse {
  id: string;
  assessment_id: string;
  student_id: string;
  status: SubmissionStatus;
  total_score?: number;
  ai_graded: boolean;
  teacher_reviewed: boolean;
  submitted_at?: string;
  answers: SubmissionAnswerResponse[];
}

// ─── Analytics ───────────────────────────────────────────────────────────────

export interface SubjectAvgPerf {
  subject_id: string;
  subject_name: string;
  avg_score: number;
  submission_rate: number;
  total_assessments: number;
}

export interface StudentLeaderboardEntry {
  student_id: string;
  first_name: string;
  last_name: string;
  avg_score: number;
  total_submissions: number;
}

export interface SchoolAnalytics {
  total_students: number;
  total_teachers: number;
  total_assessments: number;
  graded_submissions: number;
  subject_performance: SubjectAvgPerf[];
  top_performing_students: StudentLeaderboardEntry[];
  low_performing_students: StudentLeaderboardEntry[];
}

// ─── Student Dashboard ───────────────────────────────────────────────────────

export interface StudentEnrollmentView {
  enrollment_id: string;
  section_name: string;
  grade_name: string;
  academic_year: string;
}

export interface StudentSubjectView {
  subject_id: string;
  subject_name: string;
  subject_code: string;
  teacher_name: string;
}

export interface StudentAssessmentView {
  assessment_id: string;
  title: string;
  subject_name: string;
  due_date?: string;
  max_score: number;
  submission_status?: SubmissionStatus;
  score_obtained?: number;
}

export interface WeakTopicSummary {
  topic_id: string;
  topic_name: string;
  subject_name: string;
  weakness_score: number;
}

export interface StudentPerformanceView {
  subject_id: string;
  subject_name: string;
  average_score: number;
  total_assessments: number;
  submitted_count: number;
  weak_topics: WeakTopicSummary[];
}

// ─── Teacher Dashboard ───────────────────────────────────────────────────────

export interface TeacherAssignmentView {
  assignment_id: string;
  section_id: string;
  section_name: string;
  grade_name: string;
  subject_id: string;
  subject_name: string;
  is_class_teacher: boolean;
  enrolled_student_count: number;
}

export interface TeacherAssessmentView {
  assessment_id: string;
  title: string;
  subject_name: string;
  section_name: string;
  due_date?: string;
  is_published: boolean;
  total_students: number;
  submission_count: number;
  graded_count: number;
}

export interface SectionBreakdownResponse {
  section_id: string;
  section_name: string;
  grade_name: string;
  subject_performance: SubjectAvgPerf[];
  student_performance: StudentLeaderboardEntry[];
}

// ─── Pagination helper ───────────────────────────────────────────────────────

export interface PaginationParams {
  skip?: number;
  limit?: number;
}