import { useQueries, useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { getStudentByUserId, getEnrollments, getAssessments } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { School, ClipboardList, BookOpen, Calendar } from 'lucide-react';

export default function StudentDashboard() {
  const { user } = useAuthStore();

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['student-profile', user?.id],
    queryFn:  () => getStudentByUserId(user!.id),
    enabled:  !!user?.id,
  });

  const { data: enrollments, isLoading: enrollLoading } = useQuery({
    queryKey: ['my-enrollments', profile?.id],
    queryFn:  () => getEnrollments({ student_id: profile!.id }),
    enabled:  !!profile?.id,
  });

  // Current enrollment = the one from the current academic year
  const currentEnrollment = enrollments?.find((e: any) => e.academic_year?.is_current)
    ?? enrollments?.[0];

  const { data: assessments, isLoading: assessLoading } = useQuery({
    queryKey: ['section-assessments', currentEnrollment?.section?.id],
    queryFn:  () => getAssessments({
      section_id:    currentEnrollment.section.id,
      published_only: true,
    }),
    enabled: !!currentEnrollment?.section?.id,
  });

  const isLoading = profileLoading || enrollLoading;

  const upcoming = (assessments ?? []).filter((a: any) => {
    if (!a.due_date) return true;
    return new Date(a.due_date) >= new Date();
  });

  const past = (assessments ?? []).filter((a: any) =>
    a.due_date && new Date(a.due_date) < new Date()
  );

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold">
          Welcome, {user?.first_name}! 🎒
        </h1>
        {isLoading
          ? <Skeleton className="h-4 w-48 mt-1" />
          : currentEnrollment
            ? (
              <p className="text-muted-foreground text-sm mt-0.5">
                {currentEnrollment.section?.grade?.name} – Section {currentEnrollment.section?.name}
                &nbsp;·&nbsp;Roll No. {profile?.roll_number}
                &nbsp;·&nbsp;{currentEnrollment.academic_year?.name}
              </p>
            )
            : <p className="text-muted-foreground text-sm mt-0.5">No active enrollment found.</p>
        }
      </div>

      {/* Info cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Grade',        value: currentEnrollment?.section?.grade?.name ?? '—', icon: School,       color: 'bg-sky-500'    },
          { label: 'Section',      value: currentEnrollment?.section?.name ?? '—',        icon: BookOpen,     color: 'bg-indigo-500' },
          { label: 'Upcoming',     value: upcoming.length,                                  icon: Calendar,     color: 'bg-orange-500' },
          { label: 'Total Quizzes',value: assessments?.length ?? 0,                         icon: ClipboardList,color: 'bg-purple-500' },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{s.label}</p>
                  {isLoading
                    ? <Skeleton className="h-7 w-10 mt-1" />
                    : <p className="text-2xl font-bold mt-0.5">{s.value}</p>
                  }
                </div>
                <div className={`h-10 w-10 rounded-full ${s.color} flex items-center justify-center`}>
                  <s.icon className="h-5 w-5 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming assessments */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Upcoming Assessments</CardTitle>
          </CardHeader>
          <CardContent>
            {assessLoading
              ? <div className="space-y-2">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
              : upcoming.length === 0
                ? <p className="text-sm text-muted-foreground py-4">No upcoming assessments. 🎉</p>
                : upcoming.slice(0, 6).map((a: any) => (
                    <div key={a.id} className="flex items-start justify-between py-2.5 border-b last:border-0">
                      <div>
                        <p className="text-sm font-medium">{a.title}</p>
                        <p className="text-xs text-muted-foreground">{a.subject?.name} · {a.total_marks} marks</p>
                      </div>
                      <div className="text-right shrink-0 ml-2">
                        <Badge variant="outline" className="text-xs">
                          {a.due_date ? new Date(a.due_date).toLocaleDateString('en-IN') : 'Open'}
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1">{a.duration_minutes}m</p>
                      </div>
                    </div>
                  ))
            }
          </CardContent>
        </Card>

        {/* Past assessments */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Past Assessments</CardTitle>
          </CardHeader>
          <CardContent>
            {assessLoading
              ? <div className="space-y-2">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
              : past.length === 0
                ? <p className="text-sm text-muted-foreground py-4">No past assessments yet.</p>
                : past.slice(0, 6).map((a: any) => (
                    <div key={a.id} className="flex items-center justify-between py-2.5 border-b last:border-0">
                      <div>
                        <p className="text-sm font-medium">{a.title}</p>
                        <p className="text-xs text-muted-foreground">{a.subject?.name}</p>
                      </div>
                      <Badge variant="secondary">
                        {new Date(a.due_date).toLocaleDateString('en-IN')}
                      </Badge>
                    </div>
                  ))
            }
          </CardContent>
        </Card>
      </div>
    </div>
  );
}