import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getAssessments, api } from '@/services/api';
import { AdminTable } from '@/components/admin/AdminTable';
import { PageHeader } from '@/components/admin/PageHeader';
import { CreateAssessmentDialog } from '@/components/admin/CreateAssessmentDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, ClipboardList, Clock, Target, Users } from 'lucide-react';

const TYPE_COLOR: Record<string, string> = {
  quiz:      'bg-blue-100 text-blue-700',
  unit_test: 'bg-purple-100 text-purple-700',
  homework:  'bg-green-100 text-green-700',
};

export default function Assessments() {
  const [filter,      setFilter]      = useState('all');
  const [selected,    setSelected]    = useState<any>(null);
  const [createOpen,  setCreateOpen]  = useState(false);

  const { data, isLoading } = useQuery({ queryKey: ['assessments'], queryFn: getAssessments });

  const { data: questions } = useQuery({
    queryKey: ['questions', selected?.id],
    queryFn:  () => api.get(`/api/v1/assessments/${selected.id}/questions`).then(r => r.data),
    enabled:  !!selected,
  });

  const { data: submissions } = useQuery({
    queryKey: ['submissions', selected?.id],
    queryFn:  () => api.get(`/api/v1/assessments/${selected.id}/submissions`).then(r => r.data),
    enabled:  !!selected,
  });

  const filtered = (data ?? []).filter((a: any) => {
    if (filter === 'published') return a.is_published;
    if (filter === 'draft')     return !a.is_published;
    return true;
  });

  const columns = [
    {
      header: 'Assessment',
      accessor: (a: any) => (
        <div>
          <p className="font-medium">{a.title}</p>
          <p className="text-xs text-muted-foreground">
            {a.subject?.name} · {a.section?.grade?.name} Sec {a.section?.name}
          </p>
        </div>
      ),
    },
    {
      header: 'Type',
      accessor: (a: any) => (
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${TYPE_COLOR[a.assessment_type] ?? 'bg-gray-100 text-gray-700'}`}>
          {a.assessment_type?.replace('_', ' ')}
        </span>
      ),
    },
    { header: 'Marks',    accessor: (a: any) => `${a.total_marks} pts` },
    { header: 'Due',      accessor: (a: any) => a.due_date ? new Date(a.due_date).toLocaleDateString('en-IN') : '—' },
    {
      header: 'Status',
      accessor: (a: any) => (
        <Badge variant={a.is_published ? 'default' : 'secondary'}>
          {a.is_published ? 'Live' : 'Draft'}
        </Badge>
      ),
    },
  ];

  return (
    <div className="p-8">
      <div className="flex items-start justify-between mb-6">
        <PageHeader
          title="Assessments"
          description="All quizzes, tests and homework"
          count={filtered?.length}
        />
        <div className="flex items-center gap-2">
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4 mr-2" /> New Assessment
          </Button>
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="published">Published</SelectItem>
              <SelectItem value="draft">Drafts</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <AdminTable
        data={filtered}
        columns={columns}
        isLoading={isLoading}
        onRowClick={setSelected}
        emptyMessage="No assessments found. Create one to get started."
      />

      <CreateAssessmentDialog open={createOpen} onClose={() => setCreateOpen(false)} />

      {/* Detail sheet */}
      <Sheet open={!!selected} onOpenChange={open => !open && setSelected(null)}>
        <SheetContent className="w-[520px] overflow-y-auto">
          {selected && (
            <>
              <SheetHeader className="mb-4">
                <SheetTitle className="leading-snug">{selected.title}</SheetTitle>
                <div className="flex gap-2 flex-wrap">
                  <Badge variant={selected.is_published ? 'default' : 'secondary'}>
                    {selected.is_published ? 'Live' : 'Draft'}
                  </Badge>
                  <Badge variant="outline">{selected.subject?.name}</Badge>
                  <Badge variant="outline">{selected.section?.grade?.name} – Sec {selected.section?.name}</Badge>
                </div>
              </SheetHeader>

              {/* Stats row */}
              <div className="grid grid-cols-4 gap-2 mb-4">
                {[
                  { icon: ClipboardList, label: 'Marks',     value: selected.total_marks },
                  { icon: Target,        label: 'Passing',   value: selected.passing_marks },
                  { icon: Clock,         label: 'Duration',  value: `${selected.duration_minutes}m` },
                  { icon: Users,         label: 'Submitted', value: submissions?.length ?? '…' },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="bg-gray-50 rounded-lg p-2.5 text-center">
                    <Icon className="h-3.5 w-3.5 mx-auto text-muted-foreground mb-1" />
                    <p className="text-base font-bold">{value}</p>
                    <p className="text-xs text-muted-foreground">{label}</p>
                  </div>
                ))}
              </div>

              <Tabs defaultValue="questions">
                <TabsList className="w-full mb-4">
                  <TabsTrigger value="questions"   className="flex-1">Questions ({questions?.length ?? 0})</TabsTrigger>
                  <TabsTrigger value="submissions" className="flex-1">Submissions ({submissions?.length ?? 0})</TabsTrigger>
                </TabsList>

                <TabsContent value="questions" className="space-y-3">
                  {questions?.length
                    ? questions.map((q: any, idx: number) => (
                        <div key={q.id} className="p-3 border rounded-lg bg-gray-50">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <p className="text-sm font-medium">{idx + 1}. {q.question_text}</p>
                            <Badge variant="outline" className="shrink-0">{q.marks} pts</Badge>
                          </div>
                          {q.answer_options?.map((opt: any) => (
                            <div key={opt.id} className={`text-xs px-3 py-1.5 rounded mt-1 flex items-center gap-2
                              ${opt.is_correct ? 'bg-green-100 text-green-800 font-medium' : 'bg-white text-gray-600 border'}`}>
                              {opt.is_correct && <span>✓</span>}
                              {opt.option_text}
                            </div>
                          ))}
                        </div>
                      ))
                    : <p className="text-sm text-muted-foreground py-4">No questions added yet.</p>
                  }
                </TabsContent>

                <TabsContent value="submissions">
                  {submissions?.length
                    ? submissions.map((sub: any) => {
                        const pct    = Math.round((sub.score / selected.total_marks) * 100);
                        const passed = sub.score >= selected.passing_marks;
                        return (
                          <div key={sub.id} className="flex items-center justify-between py-2.5 border-b last:border-0 text-sm">
                            <div>
                              <p className="font-medium">
                                {sub.student?.user?.first_name} {sub.student?.user?.last_name}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(sub.submitted_at).toLocaleDateString('en-IN')}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">{sub.score}/{selected.total_marks}</span>
                              <Badge variant={passed ? 'default' : 'destructive'}>
                                {pct}% · {passed ? 'Pass' : 'Fail'}
                              </Badge>
                            </div>
                          </div>
                        );
                      })
                    : <p className="text-sm text-muted-foreground py-4">No submissions yet.</p>
                  }
                </TabsContent>
              </Tabs>

              {selected.description && (
                <>
                  <Separator className="my-4" />
                  <p className="text-xs font-semibold text-muted-foreground mb-1">Description</p>
                  <p className="text-sm">{selected.description}</p>
                </>
              )}

              {selected.instructions && (
                <>
                  <Separator className="my-4" />
                  <p className="text-xs font-semibold text-muted-foreground mb-1">Instructions</p>
                  <p className="text-sm">{selected.instructions}</p>
                </>
              )}
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}