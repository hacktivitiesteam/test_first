'use client';
import InfoDataTable from '@/components/app/admin/info-data-table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppHeader from '@/components/app/app-header';

export default function AdminDashboardPage() {
  return (
    <>
    <AppHeader isAdmin={true} />
    <main className="p-4 md:p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">İdarəetmə Paneli</h1>
        <p className="text-muted-foreground">"Zirvə Yoldaşı" üçün məzmun idarəetməsi.</p>
      </div>

      <Card>
          <CardHeader>
          <CardTitle>Dağ Marşrutları</CardTitle>
          <CardDescription>
            Yeni marşrutlar əlavə edin, mövcud olanları redaktə edin və ya silin.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <InfoDataTable />
        </CardContent>
      </Card>
    </main>
    </>
  );
}
