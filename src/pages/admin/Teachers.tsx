import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getTeachers, getAssignments } from '@/services/api';
import { AdminTable } from '@/components/admin/AdminTable';
import { PageHeader } from '@/components/admin/PageHeader';
import { AssignTeacherDialog } from '@/components/admin/AssignTeacherDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { UserCheck, GraduationCap, Mail, Phone, Briefcase, Calendar } from 'lucide-react';

export default function Teachers() {
  const [search,      setSearch]      = useState('');
  const [selected,    setSelected]    = useState<any>(null);
  const [assignOpen,  setAssignOpen]  = useState(false);

  const { data, isLoading } = useQuery({ queryKey: ['teachers'], queryFn: getTeachers });

  const { data: assignments } = useQuery({
    queryKey: ['assignments', selected?.id],
    queryFn:  () => getAssignments({ teacher_id: selected.id }),
    enabled:  !!selected,
  });

  const filtered = data?.filter((t: any) => {
    const name = `${t.user.first_name} ${t.user.last_name}`.toLowerCase();
    return (
      name.includes(search.toLowerCase()) ||
      t.user.email.toLowerCase().includes(search.toLowerCase())
    );
  });

  const columns = [
    {
      header: 'Name',
      accessor: (t: any) => (
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-xs font-semibold">
            {t.user.first_name[0]}{t.user.last_name[0]}
          </div>
          <div>
            <p className="font-medium">{t.user.first_name} {t.user.last_name}</p>
            <p className="text-xs text-muted-foreground">{t.user.email}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Employee ID',
      accessor: (t: any) => <span className="font-mono text-sm">{t.employee_id}</span>,
    },
    {
      header: 'Specialization',
      accessor: (t: any) => t.specialization ?? '—',
    },
    {
      header: 'Qualification',
      accessor: (t: any) => t.qualification ?? '—',
    },
    {
      header: 'Status',
      accessor: (t: any) => (
        <Badge variant={t.user.is_active ? 'default' : 'secondary'}>
          {t.user.is_active ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
  ];

  return (
    <div className="p-8">
      <PageHeader
        title="Teachers"
        description="All registered teaching staff"
        count={data?.length}
        action={
          <Button size="sm" onClick={() => setAssignOpen(true)}>
            <UserCheck className="h-4 w-4 mr-2" /> Assign Teacher
          </Button>
        }
      />

      <AdminTable
        data={filtered}
        columns={columns}
        isLoading={isLoading}
        onRowClick={setSelected}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by name or email..."
      />

      <AssignTeacherDialog open={assignOpen} onClose={() => setAssignOpen(false)} />

      {/* Detail sheet */}
      <Sheet open={!!selected} onOpenChange={open => !open && setSelected(null)}>
        <SheetContent className="w-[420px] overflow-y-auto">
          {selected && (
            <>
              <SheetHeader className="mb-6">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-xl font-bold">
                    {selected.user.first_name[0]}{selected.user.last_name[0]}
                  </div>
                  <div>
                    <SheetTitle>{selected.user.first_name} {selected.user.last_name}</SheetTitle>
                    <Badge variant={selected.user.is_active ? 'default' : 'secondary'} className="mt-1">
                      {selected.user.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </div>
              </SheetHeader>

              <div className="space-y-0">
                <DR icon={Mail}          label="Email"          value={selected.user.email} />
                <DR icon={Phone}         label="Phone"          value={selected.user.phone ?? '—'} />
                <DR icon={Briefcase}     label="Employee ID"    value={selected.employee_id} />
                <DR icon={GraduationCap} label="Qualification"  value={selected.qualification ?? '—'} />
                <DR icon={GraduationCap} label="Specialization" value={selected.specialization ?? '—'} />
                <DR icon={Calendar}      label="Joining Date"   value={selected.joining_date ?? '—'} />
              </div>

              <Separator className="my-6" />

              <p className="text-sm font-semibold mb-3">Assigned Sections</p>
              {assignments?.length
                ? assignments.map((a: any) => (
                    <div key={a.id} className="flex items-center justify-between py-2 border-b last:border-0 text-sm">
                      <span>{a.section?.grade?.name} – Section {a.section?.name}</span>
                      <Badge variant="outline">{a.subject?.name}</Badge>
                    </div>
                  ))
                : <p className="text-sm text-muted-foreground">No assignments yet.</p>
              }

              <div className="mt-4">
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full"
                  onClick={() => { setSelected(null); setAssignOpen(true); }}
                >
                  <UserCheck className="h-3.5 w-3.5 mr-2" /> Manage Assignments
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function DR({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 py-2.5 border-b last:border-0">
      <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
      <span className="text-muted-foreground w-28 shrink-0">{label}</span>
      <span className="font-medium text-sm">{value}</span>
    </div>
  );
}