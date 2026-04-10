import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getStudents, getEnrollments } from '@/services/api';
import { AdminTable } from '@/components/admin/AdminTable';
import { PageHeader } from '@/components/admin/PageHeader';
import { EnrollStudentDialog } from '@/components/admin/EnrollStudentDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { UserPlus, User, Mail, Phone, Users } from 'lucide-react';

export default function Students() {
  const [search,      setSearch]      = useState('');
  const [selected,    setSelected]    = useState<any>(null);
  const [enrollOpen,  setEnrollOpen]  = useState(false);

  const { data, isLoading } = useQuery({ queryKey: ['students'], queryFn: getStudents });

  const { data: enrollments } = useQuery({
    queryKey: ['enrollments', selected?.id],
    queryFn:  () => getEnrollments({ student_id: selected.id }),
    enabled:  !!selected,
  });

  const filtered = data?.filter((s: any) => {
    const name = `${s.user.first_name} ${s.user.last_name}`.toLowerCase();
    return (
      name.includes(search.toLowerCase()) ||
      s.admission_number?.toLowerCase().includes(search.toLowerCase()) ||
      s.user.email.toLowerCase().includes(search.toLowerCase())
    );
  });

  const columns = [
    {
      header: 'Student',
      accessor: (s: any) => (
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold">
            {s.user.first_name[0]}{s.user.last_name[0]}
          </div>
          <div>
            <p className="font-medium">{s.user.first_name} {s.user.last_name}</p>
            <p className="text-xs text-muted-foreground">{s.user.email}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Admission No.',
      accessor: (s: any) => <span className="font-mono text-sm">{s.admission_number}</span>,
    },
    {
      header: 'Roll No.',
      accessor: (s: any) => s.roll_number ?? '—',
    },
    {
      header: 'Parent',
      accessor: (s: any) => <span className="text-sm">{s.parent_name ?? '—'}</span>,
    },
    {
      header: 'DOB',
      accessor: (s: any) => s.date_of_birth ?? '—',
    },
    {
      header: 'Status',
      accessor: (s: any) => (
        <Badge variant={s.user.is_active ? 'default' : 'secondary'}>
          {s.user.is_active ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
  ];

  return (
    <div className="p-8">
      <PageHeader
        title="Students"
        description="All enrolled students"
        count={data?.length}
        action={
          <Button size="sm" onClick={() => setEnrollOpen(true)}>
            <UserPlus className="h-4 w-4 mr-2" /> Enroll Student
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
        searchPlaceholder="Search by name, admission no..."
      />

      <EnrollStudentDialog open={enrollOpen} onClose={() => setEnrollOpen(false)} />

      {/* Detail sheet */}
      <Sheet open={!!selected} onOpenChange={open => !open && setSelected(null)}>
        <SheetContent className="w-[420px] overflow-y-auto">
          {selected && (
            <>
              <SheetHeader className="mb-6">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xl font-bold">
                    {selected.user.first_name[0]}{selected.user.last_name[0]}
                  </div>
                  <div>
                    <SheetTitle>{selected.user.first_name} {selected.user.last_name}</SheetTitle>
                    <p className="text-sm text-muted-foreground font-mono mt-0.5">{selected.admission_number}</p>
                  </div>
                </div>
              </SheetHeader>

              <div className="space-y-0">
                <DR icon={Mail}  label="Email"         value={selected.user.email} />
                <DR icon={Phone} label="Phone"         value={selected.user.phone ?? '—'} />
                <DR icon={User}  label="Roll No."      value={selected.roll_number ?? '—'} />
                <DR icon={User}  label="Date of Birth" value={selected.date_of_birth ?? '—'} />
                <DR icon={Users} label="Parent"        value={selected.parent_name ?? '—'} />
                <DR icon={Phone} label="Parent Phone"  value={selected.parent_phone ?? '—'} />
              </div>

              <Separator className="my-6" />

              <p className="text-sm font-semibold mb-3">Enrollments</p>
              {enrollments?.length
                ? enrollments.map((e: any) => (
                    <div key={e.id} className="flex items-center justify-between py-2 border-b last:border-0 text-sm">
                      <span>{e.section?.grade?.name} – Section {e.section?.name}</span>
                      <Badge variant="outline">{e.academic_year?.name}</Badge>
                    </div>
                  ))
                : <p className="text-sm text-muted-foreground">No enrollments found.</p>
              }

              <div className="mt-4">
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full"
                  onClick={() => { setSelected(null); setEnrollOpen(true); }}
                >
                  <UserPlus className="h-3.5 w-3.5 mr-2" /> Manage Enrollments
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