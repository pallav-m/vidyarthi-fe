import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FormDialog } from './FormDialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert } from '@/components/ui/alert';
import {
  getTeachers, getSections, getSubjects, getAcademicYears,
  getAssignments, assignTeacher, deleteAssignment,
} from '@/services/api';

interface Props { open: boolean; onClose: () => void; }

export function AssignTeacherDialog({ open, onClose }: Props) {
  const qc = useQueryClient();
  const [teacherId,      setTeacherId]      = useState('');
  const [sectionId,      setSectionId]      = useState('');
  const [subjectId,      setSubjectId]      = useState('');
  const [academicYearId, setAcademicYearId] = useState('');
  const [isClassTeacher, setIsClassTeacher] = useState(false);
  const [error,          setError]          = useState('');
  const [success,        setSuccess]        = useState('');

  const { data: teachers }     = useQuery({ queryKey: ['teachers'],       queryFn: getTeachers });
  const { data: sections }     = useQuery({ queryKey: ['sections'],       queryFn: getSections });
  const { data: subjects }     = useQuery({ queryKey: ['subjects'],       queryFn: getSubjects });
  const { data: academicYears} = useQuery({ queryKey: ['academic-years'], queryFn: getAcademicYears });

  const { data: existingAssignments } = useQuery({
    queryKey: ['assignments', teacherId],
    queryFn:  () => getAssignments({ teacher_id: teacherId }),
    enabled:  !!teacherId,
  });

  const assign = useMutation({
    mutationFn: () => assignTeacher({
      teacher_id:       teacherId,
      section_id:       sectionId,
      subject_id:       subjectId,
      academic_year_id: academicYearId,
      is_class_teacher: isClassTeacher,
    }),
    onSuccess: () => {
      setSuccess('Teacher assigned successfully!');
      setError('');
      qc.invalidateQueries({ queryKey: ['assignments'] });
      qc.invalidateQueries({ queryKey: ['sections'] });
    },
    onError: (e: any) => {
      setError(e?.response?.data?.detail ?? 'Assignment failed.');
      setSuccess('');
    },
  });

  const unassign = useMutation({
    mutationFn: (id: string) => deleteAssignment(id),
    onSuccess: () => {
      setSuccess('Assignment removed.');
      qc.invalidateQueries({ queryKey: ['assignments'] });
    },
  });

  return (
    <FormDialog open={open} onClose={onClose} title="Assign Teacher to Section">
      <div className="space-y-4 pt-2">
        {error   && <Alert variant="destructive">{error}</Alert>}
        {success && <Alert className="border-green-300 text-green-800 bg-green-50">{success}</Alert>}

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

        <div>
          <Label className="mb-1.5 block">Teacher *</Label>
          <Select value={teacherId} onValueChange={v => { setTeacherId(v); setSuccess(''); setError(''); }}>
            <SelectTrigger><SelectValue placeholder="Select teacher" /></SelectTrigger>
            <SelectContent className="max-h-60">
              {teachers?.map((t: any) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.user.first_name} {t.user.last_name} · {t.specialization}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Current assignments */}
        {teacherId && existingAssignments?.length > 0 && (
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs font-semibold text-muted-foreground mb-2">Current Assignments</p>
            {existingAssignments.map((a: any) => (
              <div key={a.id} className="flex items-center justify-between text-sm py-1.5 border-b last:border-0">
                <span>{a.section?.grade?.name} – Sec {a.section?.name} · {a.subject?.name}</span>
                <button
                  onClick={() => unassign.mutate(a.id)}
                  className="text-xs text-red-500 hover:text-red-700 font-medium"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="mb-1.5 block">Section *</Label>
            <Select value={sectionId} onValueChange={setSectionId}>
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
            <Select value={subjectId} onValueChange={setSubjectId}>
              <SelectTrigger><SelectValue placeholder="Select subject" /></SelectTrigger>
              <SelectContent>
                {subjects?.map((s: any) => (
                  <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={isClassTeacher}
            onChange={e => setIsClassTeacher(e.target.checked)}
            className="rounded"
          />
          Assign as Class Teacher for this section
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button
            onClick={() => assign.mutate()}
            disabled={!teacherId || !sectionId || !subjectId || !academicYearId || assign.isPending}
          >
            {assign.isPending ? 'Assigning…' : 'Assign Teacher'}
          </Button>
        </div>
      </div>
    </FormDialog>
  );
}