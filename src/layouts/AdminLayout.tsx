import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import {
  LayoutDashboard, Users, GraduationCap, BookOpen,
  ClipboardList, Calendar, Settings, LogOut, School, ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV = [
  { to: '/admin',            label: 'Dashboard',      icon: LayoutDashboard, end: true },
  { to: '/admin/teachers',   label: 'Teachers',       icon: GraduationCap },
  { to: '/admin/students',   label: 'Students',       icon: Users },
  { to: '/admin/sections',   label: 'Sections',       icon: School },
  { to: '/admin/subjects',   label: 'Subjects',       icon: BookOpen },
  { to: '/admin/assessments',label: 'Assessments',    icon: ClipboardList },
  { to: '/admin/academic',   label: 'Academic Years', icon: Calendar },
  { to: '/admin/settings',   label: 'Settings',       icon: Settings },
];

export default function AdminLayout() {
  const { user, clearAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
  clearAuth();       // clears Zustand state + localStorage via persist middleware
  navigate('/login');
};

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col">
        {/* Logo */}
        <div className="h-16 flex items-center gap-2 px-6 border-b border-slate-700">
          <GraduationCap className="h-7 w-7 text-indigo-400" />
          <span className="text-lg font-bold">Vidyarthi</span>
          <span className="ml-auto text-xs bg-indigo-600 rounded px-1.5 py-0.5">Admin</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors group',
                isActive
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
              <ChevronRight className="h-3 w-3 ml-auto opacity-0 group-hover:opacity-50 transition-opacity" />
            </NavLink>
          ))}
        </nav>

        {/* User footer */}
        <div className="border-t border-slate-700 p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-8 w-8 rounded-full bg-indigo-600 flex items-center justify-center text-sm font-semibold">
              {user?.first_name?.[0]}{user?.last_name?.[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.first_name} {user?.last_name}</p>
              <p className="text-xs text-slate-400 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 text-sm text-slate-400 hover:text-red-400 transition-colors px-2 py-1.5 rounded hover:bg-slate-800"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}