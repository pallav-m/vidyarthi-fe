import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

interface Column<T> {
  header: string;
  accessor: (row: T) => React.ReactNode;
  className?: string;
}

interface Props<T> {
  data: T[] | undefined;
  columns: Column<T>[];
  isLoading: boolean;
  onRowClick?: (row: T) => void;
  searchValue?: string;
  onSearchChange?: (v: string) => void;
  searchPlaceholder?: string;
  emptyMessage?: string;
}

export function AdminTable<T extends { id: string }>({
  data, columns, isLoading, onRowClick,
  searchValue, onSearchChange, searchPlaceholder = 'Search...',
  emptyMessage = 'No records found.',
}: Props<T>) {
  return (
    <div className="space-y-4">
      {onSearchChange && (
        <div className="relative w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder={searchPlaceholder}
            value={searchValue}
            onChange={e => onSearchChange(e.target.value)}
          />
        </div>
      )}
      <div className="rounded-lg border bg-white overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              {columns.map(col => (
                <TableHead key={col.header} className={col.className}>{col.header}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading
              ? [...Array(6)].map((_, i) => (
                  <TableRow key={i}>
                    {columns.map(col => (
                      <TableCell key={col.header}><Skeleton className="h-4 w-full" /></TableCell>
                    ))}
                  </TableRow>
                ))
              : !data?.length
                ? <TableRow><TableCell colSpan={columns.length} className="text-center text-muted-foreground py-12">{emptyMessage}</TableCell></TableRow>
                : data.map(row => (
                    <TableRow
                      key={row.id}
                      onClick={() => onRowClick?.(row)}
                      className={onRowClick ? 'cursor-pointer hover:bg-indigo-50/50 transition-colors' : ''}
                    >
                      {columns.map(col => (
                        <TableCell key={col.header} className={col.className}>
                          {col.accessor(row)}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
            }
          </TableBody>
        </Table>
      </div>
    </div>
  );
}