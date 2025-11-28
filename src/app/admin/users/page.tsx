'use client';

import * as React from 'react';
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  SortingState,
  ColumnFiltersState,
} from '@tanstack/react-table';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { User } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { useFirestore } from '@/firebase';
import { collection, getDocs, orderBy, query, Firestore } from 'firebase/firestore';
import AppHeader from '@/components/app/app-header';

async function getUsers(db: Firestore): Promise<User[]> {
    const usersCol = collection(db, 'users');
    const userSnapshot = await getDocs(query(usersCol, orderBy('name', 'asc')));
    const userList = userSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    } as User));
    return userList;
}

const columns: ColumnDef<User>[] = [
    { accessorKey: 'name', header: 'Ad' },
    { accessorKey: 'surname', header: 'Soyad' },
    { accessorKey: 'email', header: 'Email' },
    { accessorKey: 'login', header: 'Login' },
    { accessorKey: 'age', header: 'Yaş' },
    { accessorKey: 'gender', header: 'Cins' },
    { accessorKey: 'region', header: 'Region' },
    { accessorKey: 'family', header: 'Ailə (Uşaq sayı)' },
    { accessorKey: 'trips_per_year', header: 'Səyahət/il' },
    { accessorKey: 'avg_budget_per_year', header: 'Büdcə/il (AZN)' },
    { accessorKey: 'vacation_type', header: 'İstirahət Növü' },
    { accessorKey: 'travel_interest', header: 'Yerli Maraq (1-10)' },
];

export default function UsersPage() {
  const [data, setData] = React.useState<User[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = React.useState('');
  
  const { toast } = useToast();
  const firestore = useFirestore();

  const loadData = React.useCallback(async () => {
    if (!firestore) return;
    setLoading(true);
    try {
      const itemsData = await getUsers(firestore);
      setData(itemsData);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Xəta', description: 'İstifadəçiləri yükləmək mümkün olmadı.' });
    } finally {
      setLoading(false);
    }
  }, [firestore, toast]);

  React.useEffect(() => {
    loadData();
  }, [loadData]);


  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    state: {
      sorting,
      columnFilters,
      globalFilter,
    },
  });

   const renderContent = () => {
        if (loading) {
            return (
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <Skeleton className="h-10 w-1/3" />
                </div>
                <Skeleton className="h-96 w-full rounded-md border" />
                <div className="flex items-center justify-end space-x-2 py-4">
                    <Skeleton className="h-10 w-24" />
                    <Skeleton className="h-10 w-24" />
                </div>
            </div>
            );
        }

        return (
            <div className="w-full">
                <div className="flex items-center justify-between py-4 gap-2">
                    <Input
                    placeholder="İstifadəçi axtar..."
                    value={globalFilter ?? ''}
                    onChange={(event) => setGlobalFilter(event.target.value)}
                    className="max-w-sm"
                    />
                </div>
                <div className="rounded-md border">
                    <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                        <TableRow key={headerGroup.id}>
                            {headerGroup.headers.map((header) => {
                            return <TableHead key={header.id}>{flexRender(header.column.columnDef.header, header.getContext())}</TableHead>;
                            })}
                        </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {table.getRowModel().rows?.length ? (
                        table.getRowModel().rows.map((row) => (
                            <TableRow key={row.id}>
                            {row.getVisibleCells().map((cell) => (
                                <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                            ))}
                            </TableRow>
                        ))
                        ) : (
                        <TableRow>
                            <TableCell colSpan={columns.length} className="h-24 text-center">
                            Nəticə tapılmadı.
                            </TableCell>
                        </TableRow>
                        )}
                    </TableBody>
                    </Table>
                </div>
                <div className="flex items-center justify-end space-x-2 py-4">
                    <Button variant="outline" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
                    Əvvəlki
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
                    Növbəti
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <>
            <AppHeader isAdmin={true} />
            <main className="p-4 md:p-8">
                <h1 className="text-3xl font-bold mb-6">Bütün İstifadəçilər</h1>
                {renderContent()}
            </main>
        </>
    );
}
