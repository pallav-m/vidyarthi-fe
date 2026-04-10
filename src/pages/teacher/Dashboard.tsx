import { useQueries, useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import {
  getTeacherByUserId, getAssignments, getAssessments,
} from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Users, ClipboardList, BookOpen, CheckCircle } from 'lucide-react';

export default function TeacherDashboard() {
  const { user } = useAuthStore();

  // Step 1: resolve teacher profile from user id
  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['teacher-profile', user?.id],
    queryFn:  () => getTeacherByUserId(user!.id),
    enabled:  !!user?.id,
  });

  const results = useQueries({
    queries: [
      {
        queryKey: ['my-assignments', profile?.id],
        queryFn:  () => getAssignments({ teacher_id: profile!.id }),
        enabled:  !!profile?.id,
      },
      {
        queryKey: ['my-assessments'],
        queryFn:  getAssessments,
        enabled:  !!profile?.id,
      },
    ],
  });

  const [assignmentsQ, assessmentsQ] = results;

  // Unique sections this teacher covers
  const uniqueSections = [
    ...new Map(
      (assignmentsQ.data ?? []).map((a: any) => [a.section?.id, a.section])
    ).values(),
  ].filter(Boolean);

  // Unique subjects this teacher teaches
  const uniqueSubjects = [
    ...new Map(
      (assignmentsQ.data ?? []).map((a: any) => [a.subject?.id, a.subject])
    ).values(),
  ].filter(Boolean);

  const allAssessments  = assessmentsQ.data ?? [];
  const published       = allAssessments.filter((a: any) => a.is_published);
  const drafts          = allAssessments.filter((a: any) => !a.is_published);
  const isLoading       = profileLoading || results.some(r => r.isLoading);

  const stats = [
    { label: 'My Sections',  value: uniqueSections.length,  icon: Users,         color: 'bg-emerald-500' },
    { label: 'Subjects',     value: uniqueSubjects.length,  icon: BookOpen,      color: 'bg-indigo-500'  },
    { label: 'Published',    value: published.length,        icon: CheckCircle,   color: 'bg-blue-500'    },
    { label: 'Drafts',       value: drafts.length,           icon: ClipboardList, color: 'bg-orange-500'  },
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold">
          Welcome back, {user?.first_name}! 👋
        </h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          {profile?.specialization
            ? `${profile.specialization} Teacher · ${profile.employee_id}`
            : 'Loading profile...'}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(s => (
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
        {/* Sections I teach */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">My Sections</CardTitle>
          </CardHeader>
          <CardContent>
            {assignmentsQ.isLoading
              ? <div className="space-y-2">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
              : uniqueSections.length === 0
                ? <p className="text-sm text-muted-foreground py-4">No sections assigned yet.</p>
                : uniqueSections.map((sec: any) => {
                    const secSubjects = (assignmentsQ.data ?? [])
                      .filter((a: any) => a.section?.id === sec.id)
                      .map((a: any) => a.subject?.name);
                    return (
                      <div key={sec.id} className="flex items-center justify-between py-2.5 border-b last:border-0">
                        <div>
                          <p className="text-sm font-medium">{sec.grade?.name} – Section {sec.name}</p>
                          <p className="text-xs text-muted-foreground">{secSubjects.join(', ')}</p>
                        </div>
                        <Badge variant="secondary">{secSubjects.length} subject{secSubjects.length !== 1 ? 's' : ''}</Badge>
                      </div>
                    );
                  })
            }
          </CardContent>
        </Card>

        {/* Recent Assessments */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Assessments</CardTitle>
          </CardHeader>
          <CardContent>
            {assessmentsQ.isLoading
              ? <div className="space-y-2">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
              : allAssessments.length === 0
                ? <p className="text-sm text-muted-foreground py-4">No assessments yet.</p>
                : allAssessments.slice(0, 8).map((a: any) => (
                    <div key={a.id} className="flex items-center justify-between py-2.5 border-b last:border-0">
                      <div>
                        <p className="text-sm font-medium truncate max-w-[220px]">{a.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {a.subject?.name} · {a.section?.grade?.name} Sec {a.section?.name}
                        </p>
                      </div>
                      <Badge variant={a.is_published ? 'default' : 'secondary'}>
                        {a.is_published ? 'Live' : 'Draft'}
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