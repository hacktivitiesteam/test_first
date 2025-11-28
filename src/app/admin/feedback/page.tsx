'use client';

import * as React from 'react';
import { getFeedback } from '@/lib/firebase-actions';
import { Feedback } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  SortingState,
  getFilteredRowModel,
  ColumnFiltersState,
} from '@tanstack/react-table';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import AppHeader from '@/components/app/app-header';
import { format, isWithinInterval, startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear } from 'date-fns';
import { useFirestore } from '@/firebase';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Download, Search } from 'lucide-react';
import Papa from 'papaparse';
import { Input } from '@/components/ui/input';

const columns: ColumnDef<Feedback>[] = [
  {
    accessorKey: 'name',
    header: 'Ad',
  },
  {
    accessorKey: 'surname',
    header: 'Soyad',
  },
  {
    accessorKey: 'email',
    header: 'Email',
  },
  {
    accessorKey: 'message',
    header: 'Mesaj',
    cell: ({ row }) => {
      const message = row.getValue('message') as string;
      return <div className="max-w-xs whitespace-pre-wrap truncate" title={message}>{message}</div>;
    },
  },
  {
    accessorKey: 'createdAt',
    header: 'Göndərilmə Tarixi',
    cell: ({ row }) => {
      const date = row.getValue('createdAt');
      try {
        return date ? format(new Date(date as string), 'dd/MM/yyyy HH:mm') : 'N/A';
      } catch (e) {
        return 'Invalid Date';
      }
    },
  },
];

export default function FeedbackPage() {
  const [data, setData] = React.useState<Feedback[]>([]);
  const [loading, setLoading] = React.useState(true);
  const { toast } = useToast();
  const [sorting, setSorting] = React.useState<SortingState>([{ id: 'createdAt', desc: true }]);
  const [dateFilter, setDateFilter] = React.useState('all');
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const firestore = useFirestore();

  const fetchData = React.useCallback(async () => {
    if(!firestore) return;
    setLoading(true);
    try {
      const feedbackData = await getFeedback(firestore);
      setData(feedbackData);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Xəta',
        description: 'Müraciətləri yükləmək mümkün olmadı.',
      });
    } finally {
      setLoading(false);
    }
  }, [firestore, toast]);
  
  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredData = React.useMemo(() => {
    let dateFilteredData = data;
    const now = new Date();

    if (dateFilter === 'today') {
      const interval = { start: startOfDay(now), end: endOfDay(now) };
      dateFilteredData = data.filter(r => isWithinInterval(new Date(r.createdAt), interval));
    } else if (dateFilter === 'this_week') {
      const interval = { start: startOfWeek(now, { weekStartsOn: 1 }), end: endOfWeek(now, { weekStartsOn: 1 }) };
      dateFilteredData = data.filter(r => isWithinInterval(new Date(r.createdAt), interval));
    } else if (dateFilter === 'this_month') {
      const interval = { start: startOfMonth(now), end: endOfMonth(now) };
      dateFilteredData = data.filter(r => isWithinInterval(new Date(r.createdAt), interval));
    } else if (dateFilter === 'this_year') {
        const interval = { start: startOfYear(now), end: endOfYear(now) };
        dateFilteredData = data.filter(r => isWithinInterval(new Date(r.createdAt), interval));
    }
    
    return dateFilteredData;
  }, [dateFilter, data]);
  
  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      sorting,
      columnFilters,
    },
  });

  const exportToCSV = () => {
    const csv = Papa.unparse(table.getRowModel().rows.map(row => row.original));
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    const dateStr = format(new Date(), 'yyyy-MM-dd_HH-mm');
    link.setAttribute('download', `Muracietler-${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="space-y-4">
            <Skeleton className="h-96 w-full" />
            <div className="flex justify-end gap-2">
                <Skeleton className="h-10 w-24" />
                <Skeleton className="h-10 w-24" />
            </div>
        </div>
      );
    }
    
    return (
        <>
            <div className="rounded-md border bg-card">
                <Table>
                <TableHeader>
                    {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                        <TableHead key={header.id}>
                           <div
                                {...{
                                className: header.column.getCanSort()
                                    ? 'cursor-pointer select-none flex items-center'
                                    : '',
                                onClick: header.column.getToggleSortingHandler(),
                                }}
                            >
                                {flexRender(header.column.columnDef.header, header.getContext())}
                                {{
                                asc: ' 🔼',
                                desc: ' 🔽',
                                }[header.column.getIsSorted() as string] ?? null}
                            </div>
                           {header.column.getCanFilter() ? (
                                <div className="mt-2">
                                     <Input
                                        placeholder={`Axtar...`}
                                        value={(header.column.getFilterValue() as string) ?? ''}
                                        onChange={(event) =>
                                            header.column.setFilterValue(event.target.value)
                                        }
                                        className="h-8 max-w-sm"
                                    />
                                </div>
                            ) : null}
                        </TableHead>
                        ))}
                    </TableRow>
                    ))}
                </TableHeader>
                <TableBody>
                    {table.getRowModel().rows?.length ? (
                    table.getRowModel().rows.map((row) => (
                        <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                            {row.getVisibleCells().map((cell) => (
                                <TableCell key={cell.id}>
                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                </TableCell>
                            ))}
                        </TableRow>
                    ))
                    ) : (
                    <TableRow>
                        <TableCell colSpan={columns.length} className="h-24 text-center">
                        Heç bir müraciət tapılmadı.
                        </TableCell>
                    </TableRow>
                    )}
                </TableBody>
                </Table>
            </div>
            <div className="flex items-center justify-end space-x-2 py-4">
                <Button
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                >
                Əvvəlki
                </Button>
                <Button
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                >
                Növbəti
                </Button>
            </div>
        </>
    );
  }

  return (
    <>
      <AppHeader isAdmin={true} />
      <main className="p-4 md:p-8">
        <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold">Bütün Müraciətlər</h1>
            <div className='flex items-center gap-4'>
                <Select value={dateFilter} onValueChange={setDateFilter}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Tarixə görə filtrlə" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Hamısı</SelectItem>
                        <SelectItem value="today">Bu gün</SelectItem>
                        <SelectItem value="this_week">Bu həftə</SelectItem>
                        <SelectItem value="this_month">Bu ay</SelectItem>
                        <SelectItem value="this_year">Bu il</SelectItem>
                    </SelectContent>
                </Select>
                 {table.getState().columnFilters.length > 0 && (
                  <Button variant="ghost" onClick={() => table.resetColumnFilters()}>
                    Filtrləri Təmizlə
                  </Button>
                )}
                <Button onClick={exportToCSV} disabled={table.getRowModel().rows.length === 0}>
                    <Download className="mr-2 h-4 w-4" />
                    CSV Yüklə
                </Button>
            </div>
        </div>
        {renderContent()}
      </main>
    </>
  );
}
