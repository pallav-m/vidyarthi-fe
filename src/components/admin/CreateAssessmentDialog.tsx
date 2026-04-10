import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FormDialog } from './FormDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Trash2, Plus } from 'lucide-react';
import {
  getSections, getSubjects, getAcademicYears, getTopics,
  createAssessment, addQuestion, publishAssessment,
} from '@/services/api';

interface Props {
  open: boolean;
  onClose: () => void;
  prefilledSectionId?: string;   // pass from teacher context
  prefilledSubjectId?: string;
}

interface MCQOption { text: string; isCorrect: boolean; }
interface QuestionDraft {
  text: string;
  marks: number;
  difficulty: number;
  topicId: string;
  options: MCQOption[];
}

const blankQuestion = (): QuestionDraft => ({
  text: '', marks: 4, difficulty: 2, topicId: '',
  options: [
    { text: '', isCorrect: true  },
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
  ],
});

const STEPS = ['Details', 'Questions', 'Review'];

export function CreateAssessmentDialog({ open, onClose, prefilledSectionId, prefilledSubjectId }: Props) {
  const qc   = useQueryClient();
  const [step, setStep]       = useState(0);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');

  // Step 1 fields
  const [title,           setTitle]           = useState('');
  const [type,            setType]            = useState('quiz');
  const [sectionId,       setSectionId]       = useState(prefilledSectionId ?? '');
  const [subjectId,       setSubjectId]       = useState(prefilledSubjectId ?? '');
  const [academicYearId,  setAcademicYearId]  = useState('');
  const [totalMarks,      setTotalMarks]      = useState(20);
  const [passingMarks,    setPassingMarks]    = useState(8);
  const [duration,        setDuration]        = useState(30);
  const [dueDate,         setDueDate]         = useState('');
  const [description,     setDescription]     = useState('');
  const [instructions,    setInstructions]    = useState('');
  const [publishNow,      setPublishNow]      = useState(false);

  // Step 2 fields
  const [questions, setQuestions] = useState<QuestionDraft[]>([blankQuestion()]);

  // Created assessment id (set after step 1 mutation)
  const [assessmentId, setAssessmentId] = useState('');

  const { data: sections }     = useQuery({ queryKey: ['sections'],       queryFn: getSections });
  const { data: subjects }     = useQuery({ queryKey: ['subjects'],       queryFn: getSubjects });
  const { data: academicYears} = useQuery({ queryKey: ['academic-years'], queryFn: getAcademicYears });
  const { data: topics }       = useQuery({
    queryKey: ['topics', subjectId],
    queryFn:  () => getTopics(subjectId),
    enabled:  !!subjectId,
  });

  // ── Mutations ──────────────────────────────────────────────────────────────
  const createMutation = useMutation({
    mutationFn: () => createAssessment({
      title, assessment_type: type,
      section_id: sectionId, subject_id: subjectId,
      academic_year_id: academicYearId,
      total_marks: totalMarks, passing_marks: passingMarks,
      duration_minutes: duration,
      due_date: dueDate || null,
      description, instructions,
    }),
    onSuccess: (data) => {
      setAssessmentId(data.id);
      setStep(1);
      setError('');
    },
    onError: (e: any) => setError(e?.response?.data?.detail ?? 'Failed to create assessment.'),
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        await addQuestion(assessmentId, {
          question_type:   'mcq',
          question_text:   q.text,
          marks:           q.marks,
          order_index:     i,
          difficulty_level: q.difficulty,
          topic_id:        q.topicId || null,
          answer_options:  q.options.map((o, oi) => ({
            option_text: o.text, is_correct: o.isCorrect, order_index: oi,
          })),
        });
      }
      if (publishNow) await publishAssessment(assessmentId);
    },
    onSuccess: () => {
      setSuccess(publishNow ? 'Assessment created and published!' : 'Assessment saved as draft.');
      setStep(2);
      qc.invalidateQueries({ queryKey: ['assessments'] });
      qc.invalidateQueries({ queryKey: ['my-assessments'] });
    },
    onError: (e: any) => setError(e?.response?.data?.detail ?? 'Failed to save questions.'),
  });

  // ── Question helpers ───────────────────────────────────────────────────────
  const updateQ = (idx: number, patch: Partial<QuestionDraft>) =>
    setQuestions(prev => prev.map((q, i) => i === idx ? { ...q, ...patch } : q));

  const updateOption = (qi: number, oi: number, patch: Partial<MCQOption>) =>
    setQuestions(prev => prev.map((q, i) => {
      if (i !== qi) return q;
      return { ...q, options: q.options.map((o, j) => j === oi ? { ...o, ...patch } : o) };
    }));

  const setCorrect = (qi: number, oi: number) =>
    setQuestions(prev => prev.map((q, i) => {
      if (i !== qi) return q;
      return { ...q, options: q.options.map((o, j) => ({ ...o, isCorrect: j === oi })) };
    }));

  const removeQ = (idx: number) =>
    setQuestions(prev => prev.filter((_, i) => i !== idx));

  const totalQMarks = questions.reduce((a, q) => a + Number(q.marks), 0);

  const handleClose = () => {
    setStep(0); setError(''); setSuccess('');
    setTitle(''); setType('quiz'); setDescription(''); setInstructions('');
    setSectionId(prefilledSectionId ?? '');
    setSubjectId(prefilledSubjectId ?? '');
    setAcademicYearId(''); setTotalMarks(20); setPassingMarks(8);
    setDuration(30); setDueDate(''); setPublishNow(false);
    setQuestions([blankQuestion()]); setAssessmentId('');
    onClose();
  };

  return (
    <FormDialog open={open} onClose={handleClose} title="Create Assessment" width="max-w-2xl">
      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-6">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold
              ${i < step ? 'bg-emerald-500 text-white' : i === step ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
              {i < step ? '✓' : i + 1}
            </div>
            <span className={`text-sm ${i === step ? 'font-semibold' : 'text-muted-foreground'}`}>{s}</span>
            {i < STEPS.length - 1 && <div className="h-px w-8 bg-gray-200" />}
          </div>
        ))}
      </div>

      {error && <Alert variant="destructive" className="mb-4">{error}</Alert>}

      {/* ── Step 0: Details ─────────────────────────────────────────────── */}
      {step === 0 && (
        <div className="space-y-4">
          <div>
            <Label className="mb-1.5 block">Title *</Label>
            <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Chapter 3 Quiz" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="mb-1.5 block">Type *</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="quiz">Quiz</SelectItem>
                  <SelectItem value="unit_test">Unit Test</SelectItem>
                  <SelectItem value="homework">Homework</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1.5 block">Academic Year *</Label>
              <Select value={academicYearId} onValueChange={setAcademicYearId}>
                <SelectTrigger><SelectValue placeholder="Select year" /></SelectTrigger>
                <SelectContent>
                  {academicYears?.map((y: any) => (
                    <SelectItem key={y.id} value={y.id}>
                      {y.name}{y.is_current ? ' (Current)' : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="mb-1.5 block">Section *</Label>
              <Select value={sectionId} onValueChange={setSectionId} disabled={!!prefilledSectionId}>
                <SelectTrigger><SelectValue placeholder="Select section" /></SelectTrigger>
                <SelectContent className="max-h-52">
                  {sections?.map((s: any) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.grade?.name} – Sec {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1.5 block">Subject *</Label>
              <Select value={subjectId} onValueChange={setSubjectId} disabled={!!prefilledSubjectId}>
                <SelectTrigger><SelectValue placeholder="Select subject" /></SelectTrigger>
                <SelectContent>
                  {subjects?.map((s: any) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label className="mb-1.5 block">Total Marks</Label>
              <Input type="number" value={totalMarks} onChange={e => setTotalMarks(Number(e.target.value))} />
            </div>
            <div>
              <Label className="mb-1.5 block">Passing Marks</Label>
              <Input type="number" value={passingMarks} onChange={e => setPassingMarks(Number(e.target.value))} />
            </div>
            <div>
              <Label className="mb-1.5 block">Duration (min)</Label>
              <Input type="number" value={duration} onChange={e => setDuration(Number(e.target.value))} />
            </div>
          </div>

          <div>
            <Label className="mb-1.5 block">Due Date</Label>
            <Input type="datetime-local" value={dueDate} onChange={e => setDueDate(e.target.value)} />
          </div>

          <div>
            <Label className="mb-1.5 block">Description</Label>
            <Textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} />
          </div>

          <div>
            <Label className="mb-1.5 block">Instructions</Label>
            <Textarea value={instructions} onChange={e => setInstructions(e.target.value)} rows={2} />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={handleClose}>Cancel</Button>
            <Button
              onClick={() => createMutation.mutate()}
              disabled={!title || !sectionId || !subjectId || !academicYearId || createMutation.isPending}
            >
              {createMutation.isPending ? 'Creating…' : 'Next: Add Questions →'}
            </Button>
          </div>
        </div>
      )}

      {/* ── Step 1: Questions ───────────────────────────────────────────── */}
      {step === 1 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-muted-foreground">
              {questions.length} question{questions.length !== 1 ? 's' : ''} ·&nbsp;
              <span className={totalQMarks !== totalMarks ? 'text-orange-500 font-medium' : 'text-green-600 font-medium'}>
                {totalQMarks}/{totalMarks} marks
              </span>
            </p>
            <Button size="sm" variant="outline" onClick={() => setQuestions(p => [...p, blankQuestion()])}>
              <Plus className="h-3.5 w-3.5 mr-1.5" /> Add Question
            </Button>
          </div>

          {questions.map((q, qi) => (
            <div key={qi} className="border rounded-xl p-4 bg-gray-50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-foreground">Q{qi + 1}</span>
                {questions.length > 1 && (
                  <button onClick={() => removeQ(qi)} className="text-red-400 hover:text-red-600">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <Input
                placeholder="Question text *"
                value={q.text}
                onChange={e => updateQ(qi, { text: e.target.value })}
              />

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <Label className="text-xs mb-1 block">Marks</Label>
                  <Input
                    type="number" value={q.marks}
                    onChange={e => updateQ(qi, { marks: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label className="text-xs mb-1 block">Difficulty (1–3)</Label>
                  <Input
                    type="number" min={1} max={3} value={q.difficulty}
                    onChange={e => updateQ(qi, { difficulty: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label className="text-xs mb-1 block">Topic</Label>
                  <Select value={q.topicId} onValueChange={v => updateQ(qi, { topicId: v })}>
                    <SelectTrigger className="text-xs"><SelectValue placeholder="Optional" /></SelectTrigger>
                    <SelectContent>
                      {topics?.map((t: any) => (
                        <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Separator />
              <p className="text-xs font-medium text-muted-foreground">Options — click radio to mark correct</p>

              {q.options.map((opt, oi) => (
                <div key={oi} className="flex items-center gap-2">
                  <button
                    onClick={() => setCorrect(qi, oi)}
                    className={`h-4 w-4 rounded-full border-2 shrink-0 transition-colors
                      ${opt.isCorrect ? 'bg-green-500 border-green-500' : 'border-gray-300 hover:border-green-400'}`}
                  />
                  <Input
                    placeholder={`Option ${oi + 1}`}
                    value={opt.text}
                    onChange={e => updateOption(qi, oi, { text: e.target.value })}
                    className={opt.isCorrect ? 'border-green-300 bg-green-50' : ''}
                  />
                </div>
              ))}
            </div>
          ))}

          <div className="flex items-center gap-3 pt-2">
            <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
              <input
                type="checkbox"
                checked={publishNow}
                onChange={e => setPublishNow(e.target.checked)}
                className="rounded"
              />
              Publish immediately after saving
            </label>
            <div className="ml-auto flex gap-2">
              <Button variant="outline" onClick={() => setStep(0)}>← Back</Button>
              <Button
                onClick={() => saveMutation.mutate()}
                disabled={
                  questions.some(q => !q.text || q.options.some(o => !o.text)) ||
                  saveMutation.isPending
                }
              >
                {saveMutation.isPending ? 'Saving…' : publishNow ? 'Save & Publish' : 'Save as Draft'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── Step 2: Review / Done ───────────────────────────────────────── */}
      {step === 2 && (
        <div className="text-center py-8">
          <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">🎉</span>
          </div>
          <h3 className="text-lg font-bold mb-1">{success}</h3>
          <p className="text-muted-foreground text-sm mb-2">
            <strong>{questions.length}</strong> questions · <strong>{totalQMarks}</strong> marks
          </p>
          {publishNow
            ? <Badge className="mb-6">Live — students can see this now</Badge>
            : <Badge variant="secondary" className="mb-6">Draft — publish when ready</Badge>
          }
          <div className="flex justify-center gap-3">
            <Button variant="outline" onClick={() => { handleClose(); }}>Done</Button>
            <Button onClick={() => {
              setStep(0); setError(''); setSuccess('');
              setTitle(''); setQuestions([blankQuestion()]); setAssessmentId('');
            }}>
              Create Another
            </Button>
          </div>
        </div>
      )}
    </FormDialog>
  );
}