import { useQueries } from '@tanstack/react-query';
import {
  getStudents, getTeachers, getSections,
  getAssessments, getAcademicYears, getSubjects,
} from '@/services/api';
import { Users, GraduationCap, School, ClipboardList, BookOpen, Calendar } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

function StatCard({ title, value, icon: Icon, color, loading }: {
  title: string; value: number | string; icon: React.ElementType;
  color: string; loading: boolean;
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground mb-1">{title}</p>
            {loading
              ? <Skeleton className="h-8 w-16" />
              : <p className="text-3xl font-bold">{value}</p>
            }
          </div>
          <div className={`h-12 w-12 rounded-full ${color} flex items-center justify-center`}>
            <Icon className="h-6 w-6 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AdminDashboard() {
  const results = useQueries({
    queries: [
      { queryKey: ['students'],      queryFn: getStudents },
      { queryKey: ['teachers'],      queryFn: getTeachers },
      { queryKey: ['sections'],      queryFn: getSections },
      { queryKey: ['assessments'],   queryFn: getAssessments },
      { queryKey: ['academic-years'],queryFn: getAcademicYears },
      { queryKey: ['subjects'],      queryFn: getSubjects },
    ],
  });

  const [students, teachers, sections, assessments, years, subjects] = results;
  const isLoading = results.some(r => r.isLoading);
  const currentYear = years.data?.find((y: any) => y.is_current);
  const published   = assessments.data?.filter((a: any) => a.is_published) ?? [];

  const stats = [
    { title: 'Total Students',     value: students.data?.length   ?? 0, icon: Users,          color: 'bg-blue-500',   loading: students.isLoading   },
    { title: 'Teachers',           value: teachers.data?.length   ?? 0, icon: GraduationCap,  color: 'bg-purple-500', loading: teachers.isLoading   },
    { title: 'Sections',           value: sections.data?.length   ?? 0, icon: School,         color: 'bg-green-500',  loading: sections.isLoading   },
    { title: 'Subjects',           value: subjects.data?.length   ?? 0, icon: BookOpen,       color: 'bg-yellow-500', loading: subjects.isLoading   },
    { title: 'Total Assessments',  value: assessments.data?.length ?? 0,icon: ClipboardList,  color: 'bg-orange-500', loading: assessments.isLoading},
    { title: 'Published Quizzes',  value: published.length,             icon: ClipboardList,  color: 'bg-indigo-500', loading: assessments.isLoading},
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-2xl font-bold">Dashboard</h1>
          {currentYear && (
            <Badge variant="secondary" className="gap-1">
              <Calendar className="h-3 w-3" />
              {currentYear.name}
            </Badge>
          )}
        </div>
        <p className="text-muted-foreground text-sm">
          Welcome back! Here's an overview of your school.
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {stats.map(s => <StatCard key={s.title} {...s} />)}
      </div>

      {/* Quick overview tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Sections */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Sections Overview</CardTitle>
          </CardHeader>
          <CardContent>
            {sections.isLoading
              ? <div className="space-y-2">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}</div>
              : (
                <div className="space-y-2">
                  {sections.data?.slice(0, 8).map((sec: any) => (
                    <div key={sec.id} className="flex items-center justify-between text-sm py-1.5 border-b last:border-0">
                      <span className="font-medium">{sec.grade?.name} – Section {sec.name}</span>
                      <Badge variant="outline">{sec.enrolled_count ?? 0} students</Badge>
                    </div>
                  ))}
                </div>
              )
            }
          </CardContent>
        </Card>

        {/* Recent Assessments */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Assessments</CardTitle>
          </CardHeader>
          <CardContent>
            {assessments.isLoading
              ? <div className="space-y-2">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}</div>
              : (
                <div className="space-y-2">
                  {assessments.data?.slice(0, 8).map((a: any) => (
                    <div key={a.id} className="flex items-center justify-between text-sm py-1.5 border-b last:border-0">
                      <span className="font-medium truncate max-w-[200px]">{a.title}</span>
                      <Badge variant={a.is_published ? 'default' : 'secondary'}>
                        {a.is_published ? 'Published' : 'Draft'}
                      </Badge>
                    </div>
                  ))}
                </div>
              )
            }
          </CardContent>
        </Card>
      </div>
    </div>
  );
}