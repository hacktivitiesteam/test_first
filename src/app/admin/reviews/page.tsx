'use client';

import * as React from 'react';
import { getReviews } from '@/lib/firebase-actions';
import { RouteReview } from '@/lib/definitions';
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
import { format } from 'date-fns';
import { useFirestore } from '@/firebase';
import { Input } from '@/components/ui/input';
import { Star, Trash2 } from 'lucide-react';
import { deleteRouteReview } from '@/lib/firebase-actions';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import Link from 'next/link';

export default function ReviewsPage() {
  const [data, setData] = React.useState<RouteReview[]>([]);
  const [loading, setLoading] = React.useState(true);
  const { toast } = useToast();
  const [sorting, setSorting] = React.useState<SortingState>([{ id: 'createdAt', desc: true }]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const firestore = useFirestore();

  const fetchData = React.useCallback(async () => {
    if(!firestore) return;
    setLoading(true);
    try {
      const reviewsData = await getReviews(firestore);
      setData(reviewsData);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Xəta',
        description: 'Rəyləri yükləmək mümkün olmadı.',
      });
    } finally {
      setLoading(false);
    }
  }, [firestore, toast]);
  
  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async (reviewId: string) => {
    if (!firestore) return;
    try {
        await deleteRouteReview(firestore, reviewId);
        toast({ title: 'Rəy silindi' });
        fetchData(); // Refresh data
    } catch (error) {
        toast({ variant: 'destructive', title: 'Xəta', description: 'Rəyi silmək mümkün olmadı' });
    }
  };
  
  const columns: ColumnDef<RouteReview>[] = [
    {
      accessorKey: 'routeSlug',
      header: 'Marşrut',
      cell: ({ row }) => <Link href={`/route/${row.getValue('routeSlug')}`} className='underline hover:text-primary'>{row.getValue('routeSlug')}</Link>
    },
    {
      accessorKey: 'userName',
      header: 'İstifadəçi',
    },
    {
      accessorKey: 'rating',
      header: 'Reytinq',
      cell: ({ row }) => {
        const rating = row.getValue('rating') as number;
        return (
            <div className='flex items-center gap-1'>
                <Star className='w-4 h-4 text-yellow-500 fill-yellow-500'/>
                <span className='font-bold'>{rating.toFixed(1)}</span>
            </div>
        )
      },
    },
    {
      accessorKey: 'comment',
      header: 'Rəy',
      cell: ({ row }) => {
        const comment = row.getValue('comment') as string;
        return <div className="max-w-xs whitespace-pre-wrap truncate" title={comment}>{comment}</div>;
      },
    },
    {
      accessorKey: 'createdAt',
      header: 'Tarix',
      cell: ({ row }) => {
        const date = row.getValue('createdAt');
        try {
          // Ensure date is a valid string or Date object before formatting
          if (!date) return 'N/A';
          const dateObj = typeof date === 'string' || date instanceof Date ? new Date(date) : null;
          if (dateObj && !isNaN(dateObj.getTime())) {
            return format(dateObj, 'dd/MM/yyyy HH:mm');
          }
          return 'Invalid Date';
        } catch (e) {
          return 'Invalid Date';
        }
      },
    },
    {
        id: 'actions',
        header: 'Əməliyyat',
        cell: ({ row }) => (
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600">
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Silməni təsdiqləyirsiniz?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Bu əməliyyat geri qaytarıla bilməz. Bu, rəyi sistemdən siləcək.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Ləğv et</AlertDialogCancel>
                    <AlertDialogAction onClick={() => handleDelete(row.original.id)} className="bg-destructive hover:bg-destructive/90">
                        Bəli, Sil
                    </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        ),
    }
  ];

  const table = useReactTable({
    data,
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
                        <TableHead key={header.id} className="align-top">
                           <div
                                {...{
                                className: header.column.getCanSort()
                                    ? 'cursor-pointer select-none flex items-center mb-2'
                                    : 'mb-2',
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
                                <div>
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
                        Heç bir rəy tapılmadı.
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
            <h1 className="text-3xl font-bold">Bütün Rəylər</h1>
            <div className='flex items-center gap-4'>
                 {table.getState().columnFilters.length > 0 && (
                  <Button variant="ghost" onClick={() => table.resetColumnFilters()}>
                    Filtrləri Təmizlə
                  </Button>
                )}
            </div>
        </div>
        {renderContent()}
      </main>
    </>
  );
}
