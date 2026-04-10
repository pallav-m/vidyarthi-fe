import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FormDialog } from './FormDialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert } from '@/components/ui/alert';
import {
  getStudents, getSections, getAcademicYears,
  getEnrollments, enrollStudent, deleteEnrollment,
} from '@/services/api';

interface Props { open: boolean; onClose: () => void; }

export function EnrollStudentDialog({ open, onClose }: Props) {
  const qc = useQueryClient();
  const [studentId,      setStudentId]      = useState('');
  const [sectionId,      setSectionId]      = useState('');
  const [academicYearId, setAcademicYearId] = useState('');
  const [error,          setError]          = useState('');
  const [success,        setSuccess]        = useState('');

  const { data: students }     = useQuery({ queryKey: ['students'],       queryFn: getStudents });
  const { data: sections }     = useQuery({ queryKey: ['sections'],       queryFn: getSections });
  const { data: academicYears} = useQuery({ queryKey: ['academic-years'], queryFn: getAcademicYears });

  const { data: existingEnrollments } = useQuery({
    queryKey: ['enrollments', studentId],
    queryFn:  () => getEnrollments({ student_id: studentId }),
    enabled:  !!studentId,
  });

  const enroll = useMutation({
    mutationFn: () => enrollStudent({
      student_id:       studentId,
      section_id:       sectionId,
      academic_year_id: academicYearId,
      enrollment_date:  new Date().toISOString().split('T')[0],
    }),
    onSuccess: () => {
      setSuccess('Student enrolled successfully!');
      setError('');
      qc.invalidateQueries({ queryKey: ['enrollments'] });
      qc.invalidateQueries({ queryKey: ['sections'] });
      qc.invalidateQueries({ queryKey: ['students'] });
    },
    onError: (e: any) => {
      setError(e?.response?.data?.detail ?? 'Enrollment failed.');
      setSuccess('');
    },
  });

  const unenroll = useMutation({
    mutationFn: (enrollmentId: string) => deleteEnrollment(enrollmentId),
    onSuccess: () => {
      setSuccess('Student removed from section.');
      qc.invalidateQueries({ queryKey: ['enrollments'] });
      qc.invalidateQueries({ queryKey: ['sections'] });
    },
  });

  const currentYear = academicYears?.find((y: any) => y.is_current);

  const handleOpen = () => {
    setError(''); setSuccess('');
    if (currentYear && !academicYearId) setAcademicYearId(currentYear.id);
  };

  return (
    <FormDialog open={open} onClose={onClose} title="Enroll Student into Section">
      <div className="space-y-4 pt-2" onFocus={handleOpen}>
        {error   && <Alert variant="destructive">{error}</Alert>}
        {success && <Alert className="border-green-300 text-green-800 bg-green-50">{success}</Alert>}

        {/* Academic Year */}
        <div>
          <Label className="mb-1.5 block">Academic Year</Label>
          <Select value={academicYearId} onValueChange={setAcademicYearId}>
            <SelectTrigger><SelectValue placeholder="Select year" /></SelectTrigger>
            <SelectContent>
              {academicYears?.map((y: any) => (
                <SelectItem key={y.id} value={y.id}>
                  {y.name} {y.is_current ? '(Current)' : ''}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Student */}
        <div>
          <Label className="mb-1.5 block">Student</Label>
          <Select value={studentId} onValueChange={v => { setStudentId(v); setSuccess(''); setError(''); }}>
            <SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger>
            <SelectContent className="max-h-60">
              {students?.map((s: any) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.user.first_name} {s.user.last_name} · {s.admission_number}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Current enrollments for selected student */}
        {studentId && existingEnrollments?.length > 0 && (
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs font-semibold text-muted-foreground mb-2">Current Enrollments</p>
            {existingEnrollments.map((e: any) => (
              <div key={e.id} className="flex items-center justify-between text-sm py-1.5 border-b last:border-0">
                <span>{e.section?.grade?.name} – Sec {e.section?.name} · {e.academic_year?.name}</span>
                <button
                  onClick={() => unenroll.mutate(e.id)}
                  className="text-xs text-red-500 hover:text-red-700 font-medium"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Section */}
        <div>
          <Label className="mb-1.5 block">Enroll into Section</Label>
          <Select value={sectionId} onValueChange={setSectionId}>
            <SelectTrigger><SelectValue placeholder="Select section" /></SelectTrigger>
            <SelectContent className="max-h-60">
              {sections?.map((s: any) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.grade?.name} – Section {s.name} · {s.academic_year?.name}
                  {' '}({s.enrolled_count ?? 0}/{s.max_students})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button
            onClick={() => enroll.mutate()}
            disabled={!studentId || !sectionId || !academicYearId || enroll.isPending}
          >
            {enroll.isPending ? 'Enrolling…' : 'Enroll Student'}
          </Button>
        </div>
      </div>
    </FormDialog>
  );
}