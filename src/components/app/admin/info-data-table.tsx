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
  VisibilityState,
} from '@tanstack/react-table';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DropdownMenu, DropdownMenuItem, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreHorizontal, PlusCircle, Edit, Trash2 } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

import { MountainRoute } from '@/lib/definitions';
import { fetchMountainRoutes, deleteMountainRoute } from '@/lib/firebase-actions';
import { useToast } from '@/hooks/use-toast';
import InfoFormSheet from './info-form-sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { useFirestore } from '@/firebase';

export default function InfoDataTable() {
  const [data, setData] = React.useState<MountainRoute[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = React.useState('');
  
  const [isFormSheetOpen, setIsFormSheetOpen] = React.useState(false);
  const [isAlertOpen, setIsAlertOpen] = React.useState(false);
  const [selectedItem, setSelectedItem] = React.useState<MountainRoute | null>(null);

  const { toast } = useToast();
  const firestore = useFirestore();

  const loadData = React.useCallback(async () => {
    if (!firestore) return;
    setLoading(true);
    try {
      const itemsData = await fetchMountainRoutes(firestore);
      setData(itemsData);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Xəta', description: 'Marşrutları yükləmək mümkün olmadı.' });
    } finally {
      setLoading(false);
    }
  }, [firestore, toast]);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddItem = () => {
    setSelectedItem(null);
    setIsFormSheetOpen(true);
  };

  const handleEditItem = (item: MountainRoute) => {
    setSelectedItem(item);
    setIsFormSheetOpen(true);
  };
  
  const handleDeleteItem = (item: MountainRoute) => {
    setSelectedItem(item);
    setIsAlertOpen(true);
  };

  const confirmDelete = () => {
    if (!selectedItem || !firestore) return;
    deleteMountainRoute(firestore, selectedItem.id)
      .then(() => {
        toast({ title: 'Uğurlu', description: `'${selectedItem.name}' marşrutu silindi.` });
        loadData();
      })
      .catch((error) => {
        toast({ variant: 'destructive', title: 'Xəta', description: 'Marşrutu silmək mümkün olmadı.' });
      })
      .finally(() => {
        setIsAlertOpen(false);
        setSelectedItem(null);
      });
  };

  const columns: ColumnDef<MountainRoute>[] = [
    {
      accessorKey: 'name',
      header: 'Marşrut Adı',
      cell: ({ row }) => <div className="font-medium">{row.original.name}</div>,
    },
    {
      accessorKey: 'region',
      header: 'Region',
    },
    {
      accessorKey: 'difficulty',
      header: 'Çətinlik',
    },
    {
      accessorKey: 'distance',
      header: 'Məsafə (km)',
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const item = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Menyu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleEditItem(item)}>
                <Edit className="mr-2 h-4 w-4" /> Redaktə et
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleDeleteItem(item)} className="text-red-500">
                <Trash2 className="mr-2 h-4 w-4" /> Sil
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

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

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
            <Skeleton className="h-10 w-1/3" />
            <Skeleton className="h-10 w-24" />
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
          placeholder="Marşrut axtar..."
          value={globalFilter ?? ''}
          onChange={(event) => setGlobalFilter(event.target.value)}
          className="max-w-sm"
        />
        <Button onClick={handleAddItem}>
            <PlusCircle className="mr-2 h-4 w-4" /> Yeni Marşrut
        </Button>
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
      <InfoFormSheet
        isOpen={isFormSheetOpen}
        onOpenChange={setIsFormSheetOpen}
        onFormSubmit={loadData}
        item={selectedItem}
      />
       <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Silməni təsdiqləyirsiz?</AlertDialogTitle>
            <AlertDialogDescription>
              Bu əməliyyat geri qaytarıla bilməz. Bu, '{selectedItem?.name}' marşrutunu sistemdən siləcək.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Ləğv et</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">
              Bəli, Sil
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
