'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2, UserPlus, Copy } from 'lucide-react';
import { createUser } from '@/lib/firebase-actions';
import { useFirestore } from '@/firebase';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const formSchema = z.object({
  name: z.string().min(2, 'Ad ən azı 2 hərf olmalıdır.'),
  surname: z.string().min(2, 'Soyad ən azı 2 hərf olmalıdır.'),
  email: z.string().email('Düzgün email daxil edin.'),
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
    },
  });
  
  const copyToClipboard = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: 'Kopyalandı', description: `${fieldName} yaddaşa kopyalandı.` });
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!firestore) return;
    try {
      const credentials = await createUser(firestore, values);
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
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Qeydiyyat</CardTitle>
          <CardDescription>Yeni hesab yaradın</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ad</FormLabel>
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
                    <FormLabel>Soyad</FormLabel>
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
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="email@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
                Hesab Yarat
              </Button>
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

    