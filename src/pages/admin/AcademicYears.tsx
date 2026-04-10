import { useQuery } from '@tanstack/react-query';
import { getAcademicYears } from '@/services/api';
import { PageHeader } from '@/components/admin/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar } from 'lucide-react';

export default function AcademicYears() {
  const { data, isLoading } = useQuery({ queryKey: ['academic-years'], queryFn: getAcademicYears });

  return (
    <div className="p-8">
      <PageHeader title="Academic Years" description="School academic year management" count={data?.length} />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading
          ? [...Array(3)].map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)
          : data?.map((y: any) => (
              <Card key={y.id} className={y.is_current ? 'border-indigo-500 ring-2 ring-indigo-200' : ''}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="h-10 w-10 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
                      <Calendar className="h-5 w-5" />
                    </div>
                    {y.is_current && <Badge>Current</Badge>}
                  </div>
                  <p className="text-lg font-bold">{y.name}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {new Date(y.start_date).toLocaleDateString('en-IN')} → {new Date(y.end_date).toLocaleDateString('en-IN')}
                  </p>
                </CardContent>
              </Card>
            ))
        }
      </div>
    </div>
  );
}