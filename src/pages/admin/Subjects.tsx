import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getSubjects, getTopics } from '@/services/api';
import { AdminTable } from '@/components/admin/AdminTable';
import { PageHeader } from '@/components/admin/PageHeader';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { BookOpen } from 'lucide-react';

export default function Subjects() {
  const [selected, setSelected] = useState<any>(null);

  const { data, isLoading } = useQuery({ queryKey: ['subjects'], queryFn: getSubjects });
  const { data: topics } = useQuery({
    queryKey: ['topics', selected?.id],
    queryFn:  () => getTopics(selected.id),
    enabled:  !!selected,
  });

  const columns = [
    {
      header: 'Subject',
      accessor: (s: any) => (
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
            <BookOpen className="h-4 w-4" />
          </div>
          <div>
            <p className="font-medium">{s.name}</p>
            <p className="text-xs text-muted-foreground">{s.description}</p>
          </div>
        </div>
      ),
    },
    { header: 'Code', accessor: (s: any) => <Badge variant="outline" className="font-mono">{s.code}</Badge> },
  ];

  return (
    <div className="p-8">
      <PageHeader title="Subjects" description="Curriculum subjects" count={data?.length} />
      <AdminTable
        data={data}
        columns={columns}
        isLoading={isLoading}
        onRowClick={setSelected}
      />

      <Sheet open={!!selected} onOpenChange={open => !open && setSelected(null)}>
        <SheetContent className="w-[400px]">
          {selected && (
            <>
              <SheetHeader className="mb-6">
                <SheetTitle>{selected.name}</SheetTitle>
                <Badge variant="outline" className="font-mono w-fit">{selected.code}</Badge>
              </SheetHeader>
              <p className="text-sm text-muted-foreground mb-6">{selected.description}</p>

              <p className="text-sm font-semibold mb-3">Topics ({topics?.length ?? 0})</p>
              {topics?.length
                ? topics.map((t: any, i: number) => (
                    <div key={t.id} className="flex items-center gap-3 py-2 border-b last:border-0 text-sm">
                      <span className="h-6 w-6 rounded-full bg-indigo-100 text-indigo-700 text-xs flex items-center justify-center font-semibold">
                        {i + 1}
                      </span>
                      {t.name}
                    </div>
                  ))
                : <p className="text-sm text-muted-foreground">No topics yet.</p>
              }
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}