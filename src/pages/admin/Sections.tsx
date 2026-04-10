import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getSections, getAcademicYears, api } from '@/services/api';
import { AdminTable } from '@/components/admin/AdminTable';
import { PageHeader } from '@/components/admin/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function Sections() {
  const [selected, setSelected] = useState<any>(null);

  const { data, isLoading } = useQuery({ queryKey: ['sections'], queryFn: getSections });
  console.log('first section raw:', JSON.stringify(data?.[0], null, 2));

  // Fetch academic years so we can resolve academic_year_id → name
  const { data: academicYears } = useQuery({
    queryKey: ['academic-years'],
    queryFn: getAcademicYears,
  });

  const yearMap: Record<string, string> = Object.fromEntries(
    (academicYears ?? []).map((y: any) => [y.id, y.name])
  );

  const { data: roster } = useQuery({
    queryKey: ['roster', selected?.id],
    queryFn:  () => api.get(`/api/v1/sections/${selected.id}/students`).then(r => r.data),
    enabled:  !!selected,
  });

  const columns = [
    {
      header: 'Section',
      accessor: (s: any) => (
        <div>
          <p className="font-medium">{s.grade?.name} – Section {s.name}</p>
          <p className="text-xs text-muted-foreground">
            {yearMap[s.academic_year_id] ?? '—'}
          </p>
        </div>
      ),
    },
    {
      header: 'Grade Level',
      accessor: (s: any) => `Grade ${s.grade?.numeric_level ?? '—'}`,
    },
    {
      header: 'Students',
      accessor: (s: any) => (
        <Badge variant="secondary">
          {s.enrolled_count ?? 0} / {s.max_students}
        </Badge>
      ),
    },
    {
      header: 'Capacity',
      accessor: (s: any) => {
        const pct = s.max_students
          ? Math.round(((s.enrolled_count ?? 0) / s.max_students) * 100)
          : 0;
        const color = pct > 80 ? 'bg-red-400' : pct > 50 ? 'bg-yellow-400' : 'bg-green-400';
        return (
          <div className="flex items-center gap-2">
            <div className="h-1.5 bg-gray-200 rounded-full w-20">
              <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
            </div>
            <span className="text-xs text-muted-foreground">{pct}%</span>
          </div>
        );
      },
    },
  ];

  return (
    <div className="p-8">
      <PageHeader
        title="Sections"
        description="All class sections and rosters"
        count={data?.length}
      />

      <AdminTable
        data={data}
        columns={columns}
        isLoading={isLoading}
        onRowClick={setSelected}
      />

      <Sheet open={!!selected} onOpenChange={open => !open && setSelected(null)}>
        <SheetContent className="w-[460px] overflow-y-auto">
          {selected && (
            <>
              <SheetHeader className="mb-4">
                <SheetTitle>{selected.grade?.name} – Section {selected.name}</SheetTitle>
                <Badge variant="outline" className="w-fit">
                  {yearMap[selected.academic_year_id] ?? selected.academic_year_id}
                </Badge>
              </SheetHeader>

              <Tabs defaultValue="roster">
                <TabsList className="w-full mb-4">
                  <TabsTrigger value="roster"   className="flex-1">
                    Roster ({roster?.length ?? 0})
                  </TabsTrigger>
                  <TabsTrigger value="teachers" className="flex-1">
                    Teachers ({selected.teacher_assignments?.length ?? 0})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="roster">
                  {roster?.length
                    ? roster.map((s: any, i: number) => (
                        <div key={s.id} className="flex items-center gap-3 py-2.5 border-b last:border-0">
                          <span className="text-xs text-muted-foreground w-5 shrink-0">{i + 1}</span>
                          <div className="h-7 w-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold shrink-0">
                            {s.first_name?.[0]}{s.last_name?.[0]}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium">{s.first_name} {s.last_name}</p>
                            <p className="text-xs text-muted-foreground">
                              Roll {s.roll_number} · {s.admission_number}
                            </p>
                          </div>
                        </div>
                      ))
                    : <p className="text-sm text-muted-foreground py-4">No students enrolled yet.</p>
                  }
                </TabsContent>

                {/* teacher_assignments is flat: { teacher_name, subject_name, is_class_teacher } */}
                <TabsContent value="teachers">
                  {selected.teacher_assignments?.length
                    ? selected.teacher_assignments.map((a: any) => (
                        <div key={a.teacher_id} className="flex items-center justify-between py-2.5 border-b last:border-0 text-sm">
                          <div>
                            <p className="font-medium">{a.teacher_name}</p>
                            {a.is_class_teacher && (
                              <span className="text-xs text-emerald-600 font-medium">Class Teacher</span>
                            )}
                          </div>
                          <Badge variant="outline">{a.subject_name}</Badge>
                        </div>
                      ))
                    : <p className="text-sm text-muted-foreground py-4">No teachers assigned yet.</p>
                  }
                </TabsContent>
              </Tabs>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}