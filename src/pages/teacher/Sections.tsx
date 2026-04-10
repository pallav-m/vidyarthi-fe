import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { getTeacherByUserId, getAssignments, api } from '@/services/api';
import { PageHeader } from '@/components/admin/PageHeader';
import { CreateAssessmentDialog } from '@/components/admin/CreateAssessmentDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Users, BookOpen, Plus } from 'lucide-react';

export default function TeacherSections() {
  const { user } = useAuthStore();
  const [selected,  setSelected]  = useState<any>(null);
  const [createFor, setCreateFor] = useState<{ sectionId: string } | null>(null);

  const { data: profile } = useQuery({
    queryKey: ['teacher-profile', user?.id],
    queryFn:  () => getTeacherByUserId(user!.id),
    enabled:  !!user?.id,
  });

  const { data: assignments, isLoading } = useQuery({
    queryKey: ['my-assignments', profile?.id],
    queryFn:  () => getAssignments({ teacher_id: profile!.id }),
    enabled:  !!profile?.id,
  });

  const { data: roster } = useQuery({
    queryKey: ['roster', selected?.id],
    queryFn:  () => api.get(`/api/v1/sections/${selected.id}/students`).then(r => r.data),
    enabled:  !!selected?.id,
  });

  // Group assignments by section
  const sectionsMap = new Map<string, { section: any; subjects: any[] }>();
  (assignments ?? []).forEach((a: any) => {
    if (!a.section) return;
    if (!sectionsMap.has(a.section.id)) {
      sectionsMap.set(a.section.id, { section: a.section, subjects: [] });
    }
    sectionsMap.get(a.section.id)!.subjects.push(a.subject);
  });
  const sections = [...sectionsMap.values()];

  return (
    <div className="p-8">
      <PageHeader
        title="My Sections"
        description="Sections you are assigned to teach"
        count={sections.length}
      />

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-44 rounded-xl" />)}
        </div>
      ) : sections.length === 0 ? (
        <p className="text-muted-foreground text-sm py-8">No sections assigned yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sections.map(({ section, subjects }) => (
            <Card
              key={section.id}
              className="cursor-pointer hover:border-emerald-400 hover:shadow-md transition-all"
              onClick={() => setSelected(section)}
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="h-10 w-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-lg">
                    {section.name}
                  </div>
                  <Badge variant="secondary">{section.enrolled_count ?? 0} students</Badge>
                </div>

                <p className="font-semibold">{section.grade?.name} – Section {section.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5 mb-3">{section.academic_year?.name}</p>

                <div className="flex flex-wrap gap-1 mb-4">
                  {subjects.map((sub: any) => (
                    <span
                      key={sub?.id}
                      className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 rounded px-2 py-0.5"
                    >
                      {sub?.name}
                    </span>
                  ))}
                </div>

                <div className="pt-3 border-t">
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full text-xs"
                    onClick={e => {
                      e.stopPropagation();
                      setCreateFor({ sectionId: section.id });
                    }}
                  >
                    <Plus className="h-3 w-3 mr-1.5" /> New Assessment for this Section
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create assessment dialog — pre-filled with section */}
      {createFor && (
        <CreateAssessmentDialog
          open={!!createFor}
          onClose={() => setCreateFor(null)}
          prefilledSectionId={createFor.sectionId}
        />
      )}

      {/* Section detail sheet */}
      <Sheet open={!!selected} onOpenChange={open => !open && setSelected(null)}>
        <SheetContent className="w-[440px] overflow-y-auto">
          {selected && (
            <>
              <SheetHeader className="mb-4">
                <SheetTitle>{selected.grade?.name} – Section {selected.name}</SheetTitle>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="w-fit">{selected.academic_year?.name}</Badge>
                  <Button
                    size="sm"
                    variant="outline"
                    className="ml-auto text-xs"
                    onClick={() => {
                      setSelected(null);
                      setCreateFor({ sectionId: selected.id });
                    }}
                  >
                    <Plus className="h-3 w-3 mr-1" /> New Assessment
                  </Button>
                </div>
              </SheetHeader>

              <Tabs defaultValue="roster">
                <TabsList className="w-full mb-4">
                  <TabsTrigger value="roster" className="flex-1">
                    <Users className="h-3.5 w-3.5 mr-1.5" />
                    Roster ({roster?.length ?? 0})
                  </TabsTrigger>
                  <TabsTrigger value="subjects" className="flex-1">
                    <BookOpen className="h-3.5 w-3.5 mr-1.5" />
                    My Subjects
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="roster">
                  {roster?.length
                    ? roster.map((s: any, i: number) => (
                        <div key={s.id} className="flex items-center gap-3 py-2.5 border-b last:border-0">
                          <span className="text-xs text-muted-foreground w-5 shrink-0">{i + 1}</span>
                          <div className="h-7 w-7 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center text-xs font-semibold shrink-0">
                            {s.first_name[0]}{s.last_name[0]}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium">{s.first_name} {s.last_name}</p>
                            <p className="text-xs text-muted-foreground">
                              Roll {s.roll_number} · {s.admission_number}
                            </p>
                          </div>
                        </div>
                      ))
                    : <p className="text-sm text-muted-foreground py-4">No students enrolled.</p>
                  }
                </TabsContent>

                <TabsContent value="subjects">
                  {sectionsMap.get(selected.id)?.subjects.map((sub: any) => (
                    <div key={sub?.id} className="flex items-center gap-3 py-2.5 border-b last:border-0">
                      <div className="h-7 w-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                        <BookOpen className="h-3.5 w-3.5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{sub?.name}</p>
                        <p className="text-xs text-muted-foreground font-mono">{sub?.code}</p>
                      </div>
                    </div>
                  ))}
                </TabsContent>
              </Tabs>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}