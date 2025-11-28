'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/context/user-provider';
import { Loader2, LogIn } from 'lucide-react';
import { getUserByLogin } from '@/lib/firebase-actions';
import { useFirestore } from '@/firebase';

const formSchema = z.object({
  login: z.string().min(1, 'Login məcburidir'),
  password: z.string().min(1, 'Parol məcburidir'),
});

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { user, login: loginUser, isLoading } = useUser();
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      login: '',
      password: '',
    },
  });

  const redirectUrl = searchParams.get('redirect_url') || '/home';

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }
  
  if (user) {
    router.replace(redirectUrl);
    return null;
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!firestore) return;
    try {
      const foundUser = await getUserByLogin(firestore, values.login);
      
      if (foundUser && foundUser.password === values.password) {
        loginUser(foundUser);
        toast({
          title: 'Giriş uğurludur',
          description: 'Yönləndirilirsiniz...',
        });
        router.replace(redirectUrl);
      } else {
        toast({
          variant: 'destructive',
          title: 'Giriş uğursuz oldu',
          description: 'Login və ya parol yanlışdır.',
        });
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Xəta',
        description: 'Giriş zamanı xəta baş verdi.',
      });
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Daxil Ol</CardTitle>
          <CardDescription>Hesabınıza daxil olun</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="login"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Login</FormLabel>
                    <FormControl>
                      <Input placeholder="login" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Parol</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LogIn className="mr-2 h-4 w-4" />}
                Daxil ol
              </Button>
            </form>
          </Form>
           <div className="mt-4 text-center text-sm">
            Hesabınız yoxdur?{' '}
            <Link href="/signup" className="underline">
              Qeydiyyatdan keçin
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
