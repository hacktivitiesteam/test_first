'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save } from 'lucide-react';
import { useUser } from '@/context/user-provider';
import { useFirestore } from '@/firebase';
import { useRouter } from 'next/navigation';
import { updateUser } from '@/lib/firebase-actions';
import { useEffect } from 'react';

const profileFormSchema = z.object({
  emergencyContactEmail: z.string().email({ message: "Düzgün e-poçt daxil edin"}).optional().or(z.literal('')),
  gender: z.enum(['male', 'female', 'other'], { required_error: 'Cins seçin' }),
  age: z.coerce.number().min(1, 'Yaş daxil edin').max(120),
  family: z.enum(['0', '1', '2+'], { required_error: 'Ailə vəziyyəti seçin' }),
  region: z.string().min(2, 'Region daxil edin'),
  trips_per_year: z.coerce.number().min(0, 'Səyahət sayı mənfi ola bilməz'),
  avg_budget_per_year: z.coerce.number().min(0, 'Büdcə mənfi ola bilməz'),
  favorite_destination: z.string().min(2, 'İstiqamət daxil edin'),
  vacation_type: z.string().min(2, 'İstirahət növü daxil edin'),
  travel_interest: z.coerce.number().min(1).max(10),
});

export default function ProfilePage() {
  const { user, login: updateUserInContext } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof profileFormSchema>>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      gender: user?.gender,
      age: user?.age,
      family: user?.family,
      region: user?.region || '',
      trips_per_year: user?.trips_per_year || 0,
      avg_budget_per_year: user?.avg_budget_per_year || 0,
      favorite_destination: user?.favorite_destination || '',
      vacation_type: user?.vacation_type || '',
      travel_interest: user?.travel_interest || 5,
      emergencyContactEmail: user?.emergencyContactEmail || '',
    },
  });
  
  useEffect(() => {
    if (user) {
        form.reset({
            gender: user.gender,
            age: user.age,
            family: user.family,
            region: user.region || '',
            trips_per_year: user.trips_per_year || 0,
            avg_budget_per_year: user.avg_budget_per_year || 0,
            favorite_destination: user.favorite_destination || '',
            vacation_type: user.vacation_type || '',
            travel_interest: user.travel_interest || 5,
            emergencyContactEmail: user.emergencyContactEmail || '',
        })
    }
  }, [user, form]);

  if (!user || !firestore) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  async function onSubmit(values: z.infer<typeof profileFormSchema>) {
    try {
      const updatedUser = await updateUser(firestore!, user!.id, values);
      updateUserInContext(updatedUser); // Update user in global context
      toast({
        title: 'Uğurlu',
        description: 'Profil məlumatlarınız yeniləndi.',
      });
      router.push('/home');
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Xəta',
        description: 'Məlumatları yeniləyərkən xəta baş verdi.',
      });
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Profil Məlumatları</CardTitle>
          <CardDescription>Daha yaxşı xidmət üçün aşağıdakı məlumatları doldurmağınızı xahiş edirik.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <FormField
                  control={form.control}
                  name="emergencyContactEmail"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>Təcili Əlaqə E-poçtu</FormLabel>
                      <FormControl><Input type="email" placeholder="emergency@example.com" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="gender"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cins</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Seçin..." /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="male">Kişi</SelectItem>
                          <SelectItem value="female">Qadın</SelectItem>
                          <SelectItem value="other">Digər</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="age"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Yaş</FormLabel>
                      <FormControl><Input type="number" placeholder="Yaşınız" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="family"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ailə (Uşaq sayı)</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Seçin..." /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="0">Uşaq yoxdur</SelectItem>
                          <SelectItem value="1">Bir uşaq var</SelectItem>
                          <SelectItem value="2+">1-dən çox</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="region"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Yaşadığınız Region</FormLabel>
                      <FormControl><Input placeholder="Məs. Bakı" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="trips_per_year"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>İl ərzində səyahət sayı</FormLabel>
                      <FormControl><Input type="number" placeholder="0" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="avg_budget_per_year"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Orta illik məzuniyyət büdcəsi (AZN)</FormLabel>
                      <FormControl><Input type="number" placeholder="1000" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="favorite_destination"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sevimli səyahət istiqaməti</FormLabel>
                      <FormControl><Input placeholder="Məs. İsmayıllı" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="vacation_type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tərcih edilən istirahət növü</FormLabel>
                      <FormControl><Input placeholder="Məs. Dağlar, Dənizkənarı" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="travel_interest"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Öz ölkənizdə səyahətə marağınız (1-10)</FormLabel>
                      <FormControl><Input type="number" min="1" max="10" placeholder="8" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-end pt-4">
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  Yadda Saxla
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
