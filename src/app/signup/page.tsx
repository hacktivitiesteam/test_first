'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2, UserPlus, Copy } from 'lucide-react';
import { createUser } from '@/lib/firebase-actions';
import { useFirestore } from '@/firebase';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';


const formSchema = z.object({
  name: z.string().min(2, 'Ad ən azı 2 hərf olmalıdır.'),
  surname: z.string().min(2, 'Soyad ən azı 2 hərf olmalıdır.'),
  email: z.string().email('Düzgün email daxil edin.'),
  // Optional fields
  gender: z.enum(['male', 'female', 'other']).optional(),
  age: z.coerce.number().positive('Yaş müsbət rəqəm olmalıdır').optional().or(z.literal('')),
  family: z.enum(['0', '1', '2+']).optional(),
  region: z.string().optional(),
  trips_per_year: z.coerce.number().min(0, 'Say mənfi ola bilməz').optional().or(z.literal('')),
  avg_budget_per_year: z.coerce.number().min(0, 'Büdcə mənfi ola bilməz').optional().or(z.literal('')),
  favorite_destination: z.string().optional(),
  vacation_type: z.string().optional(),
  travel_interest: z.coerce.number().min(1).max(10).optional().or(z.literal('')),
});


export default function SignupPage() {
  const router = useRouter();
  const { toast } = useToast();
  const firestore = useFirestore();
  const [generatedCredentials, setGeneratedCredentials] = useState<{ login: string; pass: string } | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      surname: '',
      email: '',
      gender: undefined,
      age: undefined,
      family: undefined,
      region: '',
      trips_per_year: undefined,
      avg_budget_per_year: undefined,
      favorite_destination: '',
      vacation_type: '',
      travel_interest: undefined,
    },
  });
  
  const copyToClipboard = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: 'Kopyalandı', description: `${fieldName} yaddaşa kopyalandı.` });
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!firestore) return;
    try {
      // Filter out empty optional values so they don't overwrite existing data with empty strings
      const userData = Object.fromEntries(
        Object.entries(values).filter(([_, v]) => v !== '' && v !== undefined)
      );

      const credentials = await createUser(firestore, userData as any);
      setGeneratedCredentials(credentials);
      toast({
        title: 'Hesab yaradıldı!',
        description: 'Login və parolunuzu təhlükəsiz yerdə saxlayın.',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Xəta',
        description: error.message || 'Hesab yaradılarkən xəta baş verdi.',
      });
    }
  }
  
  if (generatedCredentials) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
        <Card className="w-full max-w-sm">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Qeydiyyat Uğurludur!</CardTitle>
            <CardDescription>Hesabınıza daxil olmaq üçün bu məlumatları istifadə edin. Onları təhlükəsiz yerdə saxlamağı unutmayın.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <AlertTitle className="font-bold">Sizin Login</AlertTitle>
              <AlertDescription className="flex items-center justify-between">
                <span className="font-mono">{generatedCredentials.login}</span>
                <Button variant="ghost" size="icon" onClick={() => copyToClipboard(generatedCredentials.login, 'Login')}>
                    <Copy className="h-4 w-4"/>
                </Button>
              </AlertDescription>
            </Alert>
             <Alert>
              <AlertTitle className="font-bold">Sizin Parolunuz</AlertTitle>
              <AlertDescription className="flex items-center justify-between">
                <span className="font-mono">{generatedCredentials.pass}</span>
                <Button variant="ghost" size="icon" onClick={() => copyToClipboard(generatedCredentials.pass, 'Parol')}>
                    <Copy className="h-4 w-4"/>
                </Button>
              </AlertDescription>
            </Alert>
            <Button asChild className="w-full">
              <Link href="/login">Daxil Ol</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-2xl my-8">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Qeydiyyat</CardTitle>
          <CardDescription>Yeni hesab yaradın. Məcburi sahələr * ilə işarələnib.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Ad <span className="text-red-500">*</span></FormLabel>
                            <FormControl>
                            <Input placeholder="Adınız" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="surname"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Soyad <span className="text-red-500">*</span></FormLabel>
                            <FormControl>
                            <Input placeholder="Soyadınız" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                        <FormItem className="md:col-span-2">
                            <FormLabel>Email <span className="text-red-500">*</span></FormLabel>
                            <FormControl>
                            <Input type="email" placeholder="email@example.com" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                </div>

                <Separator />
                <p className="text-sm text-muted-foreground">Daha yaxşı xidmət üçün aşağıdakı məlumatları doldurmağınızı xahiş edirik (könüllü).</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                            <FormControl><Input type="number" placeholder="Yaşınız" {...field} onChange={event => field.onChange(+event.target.value)} /></FormControl>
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
                            <FormControl><Input type="number" placeholder="0" {...field} onChange={event => field.onChange(+event.target.value)} /></FormControl>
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
                            <FormControl><Input type="number" placeholder="1000" {...field} onChange={event => field.onChange(+event.target.value)} /></FormControl>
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
                            <FormItem className="md:col-span-2">
                            <FormLabel>Öz ölkənizdə səyahətə marağınız (1-10)</FormLabel>
                            <FormControl><Input type="number" min="1" max="10" placeholder="8" {...field} onChange={event => field.onChange(+event.target.value)} /></FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
              </div>
              <div className='pt-4'>
                <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
                    Hesab Yarat
                </Button>
              </div>
            </form>
          </Form>
          <div className="mt-4 text-center text-sm">
            Artıq hesabınız var?{' '}
            <Link href="/login" className="underline">
              Daxil olun
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
