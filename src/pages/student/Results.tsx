import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { getStudentByUserId, getEnrollments, api } from '@/services/api';
import { PageHeader } from '@/components/admin/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { CheckCircle, XCircle, TrendingUp } from 'lucide-react';

export default function StudentResults() {
  const { user } = useAuthStore();

  const { data: profile } = useQuery({
    queryKey: ['student-profile', user?.id],
    queryFn:  () => getStudentByUserId(user!.id),
    enabled:  !!user?.id,
  });

  const { data: enrollments } = useQuery({
    queryKey: ['my-enrollments', profile?.id],
    queryFn:  () => getEnrollments({ student_id: profile!.id }),
    enabled:  !!profile?.id,
  });

  const currentEnrollment = enrollments?.find((e: any) => e.academic_year?.is_current)
    ?? enrollments?.[0];

  const { data: submissions, isLoading } = useQuery({
    queryKey: ['my-submissions', profile?.id],
    queryFn:  () => api.get('/api/v1/assessments/submissions/mine').then(r => r.data),
    enabled:  !!profile?.id,
  });

  // Summary stats
  const total   = submissions?.length ?? 0;
  const passed  = submissions?.filter((s: any) => s.score >= s.assessment?.passing_marks).length ?? 0;
  const avgPct  = total > 0
    ? Math.round(submissions!.reduce((acc: number, s: any) => {
        return acc + ((s.score / s.assessment?.total_marks) * 100);
      }, 0) / total)
    : 0;

  // Group by subject
  const bySubject: Record<string, { name: string; submissions: any[] }> = {};
  (submissions ?? []).forEach((s: any) => {
    const subName = s.assessment?.subject?.name ?? 'Unknown';
    if (!bySubject[subName]) bySubject[subName] = { name: subName, submissions: [] };
    bySubject[subName].submissions.push(s);
  });

  return (
    <div className="p-8">
      <PageHeader title="My Results" description="All your assessment submissions" />

      {/* Summary banner */}
      {!isLoading && total > 0 && (
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Attempted',  value: total,          color: 'text-slate-700',  bg: 'bg-slate-100'  },
            { label: 'Passed',     value: passed,         color: 'text-green-700',  bg: 'bg-green-100'  },
            { label: 'Avg. Score', value: `${avgPct}%`,   color: 'text-indigo-700', bg: 'bg-indigo-100' },
          ].map(({ label, value, color, bg }) => (
            <div key={label} className={`${bg} rounded-xl p-5 text-center`}>
              <p className={`text-3xl font-bold ${color}`}>{value}</p>
              <p className="text-sm text-muted-foreground mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      )}

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)}
        </div>
      ) : total === 0 ? (
        <div className="text-center py-16">
          <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-lg font-semibold">No results yet</p>
          <p className="text-sm text-muted-foreground">Complete some assessments to see your results here.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.values(bySubject).map(({ name, submissions: subs }) => {
            const subAvg = Math.round(
              subs.reduce((acc, s) => acc + ((s.score / s.assessment?.total_marks) * 100), 0) / subs.length
            );
            return (
              <Card key={name}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{name}</CardTitle>
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-24 bg-gray-200 rounded-full">
                        <div
                          className={`h-full rounded-full ${subAvg >= 60 ? 'bg-green-400' : 'bg-red-400'}`}
                          style={{ width: `${subAvg}%` }}
                        />
                      </div>
                      <span className="text-sm font-semibold">{subAvg}% avg</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {subs.map((sub: any) => {
                      const pct    = Math.round((sub.score / sub.assessment?.total_marks) * 100);
                      const passed = sub.score >= sub.assessment?.passing_marks;
                      return (
                        <div key={sub.id} className="flex items-center justify-between py-2 border-b last:border-0 text-sm">
                          <div className="flex items-center gap-2">
                            {passed
                              ? <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
                              : <XCircle    className="h-4 w-4 text-red-400 shrink-0" />
                            }
                            <div>
                              <p className="font-medium">{sub.assessment?.title}</p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(sub.submitted_at).toLocaleDateString('en-IN')}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">{sub.score}/{sub.assessment?.total_marks}</span>
                            <Badge variant={passed ? 'default' : 'destructive'}>
                              {pct}%
                            </Badge>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}