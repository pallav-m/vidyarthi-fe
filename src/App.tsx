import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';

import AdminLayout   from '@/layouts/AdminLayout';
import TeacherLayout from '@/layouts/TeacherLayout';
import StudentLayout from '@/layouts/StudentLayout';

import LoginPage from '@/pages/auth/LoginPage';

import AdminDashboard from '@/pages/admin/Dashboard';
import Teachers       from '@/pages/admin/Teachers';
import Students       from '@/pages/admin/Students';
import Sections       from '@/pages/admin/Sections';
import Subjects       from '@/pages/admin/Subjects';
import Assessments    from '@/pages/admin/Assessments';
import AcademicYears  from '@/pages/admin/AcademicYears';

import TeacherDashboard    from '@/pages/teacher/Dashboard';
import TeacherAssessments  from '@/pages/teacher/Assessments';
import TeacherSections     from '@/pages/teacher/Sections';

import StudentDashboard   from '@/pages/student/Dashboard';
import StudentAssessments from '@/pages/student/Assessments';
import StudentResults     from '@/pages/student/Results';

const Placeholder = ({ name }: { name: string }) => (
  <div className="p-8">
    <h1 className="text-2xl font-bold text-gray-800">{name}</h1>
    <p className="text-muted-foreground mt-1">Coming soon...</p>
  </div>
);

function ProtectedRoute({ children, allowedRoles }: {
  children: React.ReactNode; allowedRoles: string[];
}) {
  const { token, user } = useAuthStore();
  if (!token || !user) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(user.role)) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  const { user, token } = useAuthStore();

  const defaultRedirect = () => {
    if (!token || !user) return '/login';
    if (user.role === 'admin')   return '/admin';
    if (user.role === 'teacher') return '/teacher';
    return '/student';
  };

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      {/* ── Admin ── */}
      <Route path="/admin" element={
        <ProtectedRoute allowedRoles={['admin']}><AdminLayout /></ProtectedRoute>
      }>
        <Route index              element={<AdminDashboard />} />
        <Route path="teachers"    element={<Teachers />} />
        <Route path="students"    element={<Students />} />
        <Route path="sections"    element={<Sections />} />
        <Route path="subjects"    element={<Subjects />} />
        <Route path="assessments" element={<Assessments />} />
        <Route path="academic"    element={<AcademicYears />} />
        <Route path="settings"    element={<Placeholder name="Settings ⚙️" />} />
      </Route>

      {/* ── Teacher ── */}
      <Route path="/teacher" element={
        <ProtectedRoute allowedRoles={['teacher']}><TeacherLayout /></ProtectedRoute>
      }>
        <Route index              element={<TeacherDashboard />} />
        <Route path="assessments" element={<TeacherAssessments />} />
        <Route path="sections"    element={<TeacherSections />} />
        <Route path="subjects"    element={<Placeholder name="Subjects 📚" />} />
      </Route>

      {/* ── Student ── */}
      <Route path="/student" element={
        <ProtectedRoute allowedRoles={['student']}><StudentLayout /></ProtectedRoute>
      }>
        <Route index              element={<StudentDashboard />} />
        <Route path="assessments" element={<StudentAssessments />} />
        <Route path="results"     element={<StudentResults />} />
      </Route>

      <Route path="*" element={<Navigate to={defaultRedirect()} replace />} />
    </Routes>
  );
}