'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/context/user-provider';
import { Loader2, LogIn } from 'lucide-react';
import { getUserByLogin } from '@/lib/firebase-actions';
import { useFirestore } from '@/firebase';
import AppHeader from '@/components/app/app-header';

type Lang = 'az' | 'en' | 'ru';

const translations = {
    az: {
        title: 'Daxil Ol',
        description: 'Hesabınıza daxil olun',
        loginLabel: 'Login',
        passwordLabel: 'Parol',
        loginButton: 'Daxil ol',
        noAccount: 'Hesabınız yoxdur?',
        signUp: 'Qeydiyyatdan keçin',
        loginSuccessTitle: 'Giriş uğurludur',
        loginSuccessDesc: 'Yönləndirilirsiniz...',
        loginErrorTitle: 'Giriş uğursuz oldu',
        loginErrorDesc: 'Login və ya parol yanlışdır.',
        genericError: 'Giriş zamanı xəta baş verdi.',
        requiredField: 'Bu sahə məcburidir'
    },
    en: {
        title: 'Login',
        description: 'Login to your account',
        loginLabel: 'Login',
        passwordLabel: 'Password',
        loginButton: 'Login',
        noAccount: "Don't have an account?",
        signUp: 'Sign up',
        loginSuccessTitle: 'Login Successful',
        loginSuccessDesc: 'Redirecting...',
        loginErrorTitle: 'Login Failed',
        loginErrorDesc: 'Incorrect login or password.',
        genericError: 'An error occurred during login.',
        requiredField: 'This field is required'
    },
    ru: {
        title: 'Вход',
        description: 'Войдите в свой аккаунт',
        loginLabel: 'Логин',
        passwordLabel: 'Пароль',
        loginButton: 'Войти',
        noAccount: 'Нет аккаунта?',
        signUp: 'Зарегистрироваться',
        loginSuccessTitle: 'Вход выполнен успешно',
        loginSuccessDesc: 'Перенаправление...',
        loginErrorTitle: 'Ошибка входа',
        loginErrorDesc: 'Неверный логин или пароль.',
        genericError: 'Произошла ошибка при входе.',
        requiredField: 'Это поле обязательно'
    }
};

const createFormSchema = (lang: Lang) => z.object({
  login: z.string().min(1, translations[lang].requiredField),
  password: z.string().min(1, translations[lang].requiredField),
});


export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { user, login: loginUser, isLoading: isUserLoading } = useUser();
  const firestore = useFirestore();
  const [lang, setLang] = useState<Lang>('az');
  const redirectUrl = searchParams.get('redirect_url') || '/home';

  useEffect(() => {
    const savedLang = localStorage.getItem('app-lang') as Lang | null;
    if (savedLang) setLang(savedLang);
    
    const handleStorageChange = () => {
        const newLang = localStorage.getItem('app-lang') as Lang | null;
        if (newLang && newLang !== lang) setLang(newLang);
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('app-lang-change', handleStorageChange);
    
    return () => {
        window.removeEventListener('storage', handleStorageChange);
        window.removeEventListener('app-lang-change', handleStorageChange);
    };
  }, [lang]);
  
  useEffect(() => {
    if (!isUserLoading && user) {
      router.replace(redirectUrl);
    }
  }, [user, isUserLoading, router, redirectUrl]);


  const handleSetLang = (newLang: Lang) => {
    setLang(newLang);
    localStorage.setItem('app-lang', newLang);
    const event = new Event('app-lang-change');
    window.dispatchEvent(event);
  };

  const t = translations[lang];
  const formSchema = createFormSchema(lang);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      login: '',
      password: '',
    },
  });

  if (isUserLoading || user) {
    return <div className="flex min-h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!firestore) return;
    try {
      const foundUser = await getUserByLogin(firestore, values.login);
      
      if (foundUser && foundUser.password === values.password) {
        loginUser(foundUser);
        toast({
          title: t.loginSuccessTitle,
          description: t.loginSuccessDesc,
        });
        // The useEffect will handle the redirection
      } else {
        toast({
          variant: 'destructive',
          title: t.loginErrorTitle,
          description: t.loginErrorDesc,
        });
      }
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Xəta',
        description: t.genericError,
      });
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader lang={lang} setLang={handleSetLang} />
      <div className="flex flex-1 items-center justify-center bg-muted/40 p-4">
        <Card className="w-full max-w-sm">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">{t.title}</CardTitle>
            <CardDescription>{t.description}</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="login"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t.loginLabel}</FormLabel>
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
                      <FormLabel>{t.passwordLabel}</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••••" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LogIn className="mr-2 h-4 w-4" />}
                  {t.loginButton}
                </Button>
              </form>
            </Form>
            <div className="mt-4 text-center text-sm">
              {t.noAccount}{' '}
              <Link href="/signup" className="underline">
                {t.signUp}
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
