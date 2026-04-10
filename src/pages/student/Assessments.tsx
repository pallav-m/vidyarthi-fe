import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { getStudentByUserId, getEnrollments, getAssessments, api } from '@/services/api';
import { PageHeader } from '@/components/admin/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Clock, Target, CheckCircle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function StudentAssessments() {
  const { user }       = useAuthStore();
  const qc             = useQueryClient();
  const [taking, setTaking]     = useState<any>(null);  // active assessment
  const [answers, setAnswers]   = useState<Record<string, string>>({});
  const [result, setResult]     = useState<any>(null);  // submission result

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

  const { data: assessments, isLoading } = useQuery({
    queryKey: ['section-assessments', currentEnrollment?.section?.id],
    queryFn:  () => getAssessments({ section_id: currentEnrollment.section.id, published_only: true }),
    enabled:  !!currentEnrollment?.section?.id,
  });

  const { data: questions, isLoading: qLoading } = useQuery({
    queryKey: ['questions', taking?.id],
    queryFn:  () => api.get(`/api/v1/assessments/${taking.id}/questions`).then(r => r.data),
    enabled:  !!taking?.id,
  });

  const submitMutation = useMutation({
    mutationFn: (payload: { answers: { question_id: string; selected_option_id: string }[] }) =>
      api.post(`/api/v1/assessments/${taking.id}/submit`, payload).then(r => r.data),
    onSuccess: (data) => {
      setResult(data);
      setAnswers({});
      qc.invalidateQueries({ queryKey: ['section-assessments'] });
    },
  });

  const handleSubmit = () => {
    const answersArr = Object.entries(answers).map(([question_id, selected_option_id]) => ({
      question_id, selected_option_id,
    }));
    submitMutation.mutate({ answers: answersArr });
  };

  const answeredCount = Object.keys(answers).length;
  const totalQ        = questions?.length ?? 0;
  const allAnswered   = answeredCount === totalQ && totalQ > 0;

  const upcoming = (assessments ?? []).filter((a: any) => !a.due_date || new Date(a.due_date) >= new Date());
  const past     = (assessments ?? []).filter((a: any) => a.due_date && new Date(a.due_date) < new Date());

  return (
    <div className="p-8">
      <PageHeader title="Assessments" description="Your quizzes and tests" />

      {/* Upcoming */}
      <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Upcoming</h2>
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-44 rounded-xl" />)}
        </div>
      ) : upcoming.length === 0 ? (
        <p className="text-muted-foreground text-sm mb-8">No upcoming assessments. 🎉</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {upcoming.map((a: any) => (
            <Card key={a.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <Badge variant="outline" className="mb-3 text-xs">
                  {a.assessment_type?.replace('_', ' ')}
                </Badge>
                <p className="font-semibold mb-0.5 leading-snug">{a.title}</p>
                <p className="text-xs text-muted-foreground mb-4">{a.subject?.name}</p>
                <div className="flex items-center gap-3 text-xs text-muted-foreground mb-4">
                  <span className="flex items-center gap-1"><Target className="h-3 w-3" />{a.total_marks} marks</span>
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{a.duration_minutes}m</span>
                </div>
                <Button
                  className="w-full"
                  size="sm"
                  onClick={() => { setTaking(a); setAnswers({}); setResult(null); }}
                >
                  Start Quiz
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Past */}
      <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Past</h2>
      {past.length === 0 ? (
        <p className="text-muted-foreground text-sm">No past assessments yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {past.map((a: any) => (
            <Card key={a.id} className="opacity-75">
              <CardContent className="p-5">
                <Badge variant="secondary" className="mb-3 text-xs">
                  {a.assessment_type?.replace('_', ' ')}
                </Badge>
                <p className="font-semibold mb-0.5 leading-snug">{a.title}</p>
                <p className="text-xs text-muted-foreground">{a.subject?.name}</p>
                <p className="text-xs text-muted-foreground mt-2">
                  Due: {new Date(a.due_date).toLocaleDateString('en-IN')}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* ── Quiz Dialog ─────────────────────────────────────────────────────── */}
      <Dialog open={!!taking} onOpenChange={open => { if (!open) { setTaking(null); setResult(null); setAnswers({}); }}}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">

          {/* Result screen */}
          {result ? (
            <div className="text-center py-8">
              {result.score >= taking?.passing_marks
                ? <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                : <AlertCircle className="h-16 w-16 text-red-400 mx-auto mb-4" />
              }
              <h2 className="text-2xl font-bold mb-1">
                {result.score >= taking?.passing_marks ? 'Well done!' : 'Better luck next time'}
              </h2>
              <p className="text-muted-foreground mb-6">
                You scored <span className="font-bold text-foreground">{result.score}</span> out of {taking?.total_marks}
              </p>
              <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto mb-8">
                {[
                  { label: 'Score',    value: result.score },
                  { label: 'Passing',  value: taking?.passing_marks },
                  { label: 'Result',   value: result.score >= taking?.passing_marks ? 'Pass ✓' : 'Fail ✗' },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-gray-50 rounded-lg p-3 text-center">
                    <p className="font-bold text-lg">{value}</p>
                    <p className="text-xs text-muted-foreground">{label}</p>
                  </div>
                ))}
              </div>
              <Button onClick={() => { setTaking(null); setResult(null); }}>Close</Button>
            </div>
          ) : (
            <>
              <DialogHeader className="mb-2">
                <DialogTitle>{taking?.title}</DialogTitle>
                <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                  <span>{taking?.subject?.name}</span>
                  <span>·</span>
                  <span>{taking?.total_marks} marks</span>
                  <span>·</span>
                  <span>{taking?.duration_minutes} min</span>
                  <span className="ml-auto font-medium text-foreground">
                    {answeredCount}/{totalQ} answered
                  </span>
                </div>
              </DialogHeader>

              {/* Progress bar */}
              <div className="h-1.5 bg-gray-100 rounded-full mb-6">
                <div
                  className="h-full bg-sky-500 rounded-full transition-all duration-300"
                  style={{ width: totalQ ? `${(answeredCount / totalQ) * 100}%` : '0%' }}
                />
              </div>

              {qLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-28 w-full rounded-xl" />)}
                </div>
              ) : (
                <div className="space-y-6">
                  {questions?.map((q: any, idx: number) => (
                    <div key={q.id}>
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <p className="text-sm font-medium leading-relaxed">
                          <span className="text-muted-foreground mr-2">{idx + 1}.</span>
                          {q.question_text}
                        </p>
                        <Badge variant="outline" className="shrink-0 text-xs">{q.marks} pts</Badge>
                      </div>
                      <div className="space-y-2">
                        {q.answer_options?.map((opt: any) => {
                          const chosen = answers[q.id] === opt.id;
                          return (
                            <button
                              key={opt.id}
                              onClick={() => setAnswers(prev => ({ ...prev, [q.id]: opt.id }))}
                              className={cn(
                                'w-full text-left text-sm px-4 py-2.5 rounded-lg border transition-all',
                                chosen
                                  ? 'border-sky-500 bg-sky-50 text-sky-800 font-medium'
                                  : 'border-gray-200 bg-white hover:border-sky-300 hover:bg-sky-50/50'
                              )}
                            >
                              {opt.option_text}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Submit footer */}
              <div className="flex items-center justify-between pt-6 mt-2 border-t">
                <p className="text-sm text-muted-foreground">
                  {allAnswered
                    ? '✓ All questions answered'
                    : `${totalQ - answeredCount} question${totalQ - answeredCount !== 1 ? 's' : ''} remaining`
                  }
                </p>
                <Button
                  onClick={handleSubmit}
                  disabled={!allAnswered || submitMutation.isPending}
                  className="min-w-[120px]"
                >
                  {submitMutation.isPending ? 'Submitting…' : 'Submit Quiz'}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}