'use client';

import { useState, useEffect } from 'react';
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
import AppHeader from '@/components/app/app-header';

type Lang = 'az' | 'en' | 'ru';

const translations = {
    az: {
        title: 'Qeydiyyat',
        description: 'Yeni hesab yaradın. Məcburi sahələr * ilə işarələnib.',
        successTitle: 'Qeydiyyat Uğurludur!',
        successDescription: 'Hesabınıza daxil olmaq üçün bu məlumatları istifadə edin. Onları təhlükəsiz yerdə saxlamağı unutmayın.',
        yourLogin: 'Sizin Login',
        yourPassword: 'Sizin Parolunuz',
        loginButton: 'Daxil Ol',
        nameLabel: 'Ad',
        surnameLabel: 'Soyad',
        emailLabel: 'Email',
        emergencyContactEmailLabel: "Təcili Əlaqə E-poçtu",
        optionalFieldsTitle: 'Daha yaxşı xidmət üçün aşağıdakı məlumatları doldurmağınızı xahiş edirik (könüllü).',
        genderLabel: 'Cins',
        genderMale: 'Kişi',
        genderFemale: 'Qadın',
        genderOther: 'Digər',
        ageLabel: 'Yaş',
        familyLabel: 'Ailə (Uşaq sayı)',
        familyNone: 'Uşaq yoxdur',
        familyOne: 'Bir uşaq var',
        familyMany: '1-dən çox',
        regionLabel: 'Yaşadığınız Region',
        tripsPerYearLabel: 'İl ərzində səyahət sayı',
        avgBudgetLabel: 'Orta illik məzuniyyət büdcəsi (AZN)',
        favDestinationLabel: 'Sevimli səyahət istiqaməti',
        vacationTypeLabel: 'Tərcih edilən istirahət növü',
        travelInterestLabel: 'Öz ölkənizdə səyahətə marağınız (1-10)',
        createAccountButton: 'Hesab Yarat',
        haveAccount: 'Artıq hesabınız var?',
        copied: 'Kopyalandı',
        accountCreated: 'Hesab yaradıldı!',
        saveCredentials_desc: 'Login və parolunuzu təhlükəsiz yerdə saxlayın.',
        errorTitle: 'Xəta',
        createError: 'Hesab yaradılarkən xəta baş verdi.',
        validation: {
            name: 'Ad ən azı 2 hərf olmalıdır.',
            surname: 'Soyad ən azı 2 hərf olmalıdır.',
            email: 'Düzgün email daxil edin.',
            emergencyContactEmail: 'Düzgün təcili əlaqə e-poçtu daxil edin.',
            age: 'Yaş müsbət rəqəm olmalıdır',
            trips: 'Say mənfi ola bilməz',
            budget: 'Büdcə mənfi ola bilməz'
        }
    },
    en: {
        title: 'Sign Up',
        description: 'Create a new account. Required fields are marked with *.',
        successTitle: 'Registration Successful!',
        successDescription: 'Use these credentials to log in to your account. Remember to save them in a safe place.',
        yourLogin: 'Your Login',
        yourPassword: 'Your Password',
        loginButton: 'Login',
        nameLabel: 'Name',
        surnameLabel: 'Surname',
        emailLabel: 'Email',
        emergencyContactEmailLabel: "Emergency Contact Email",
        optionalFieldsTitle: 'Please fill in the following information for a better service (optional).',
        genderLabel: 'Gender',
        genderMale: 'Male',
        genderFemale: 'Female',
        genderOther: 'Other',
        ageLabel: 'Age',
        familyLabel: 'Family (Number of children)',
        familyNone: 'No children',
        familyOne: 'One child',
        familyMany: 'More than one',
        regionLabel: 'Region of Residence',
        tripsPerYearLabel: 'Number of trips per year',
        avgBudgetLabel: 'Average annual vacation budget (AZN)',
        favDestinationLabel: 'Favorite travel destination',
        vacationTypeLabel: 'Preferred type of vacation',
        travelInterestLabel: 'Interest in traveling within your own country (1-10)',
        createAccountButton: 'Create Account',
        haveAccount: 'Already have an account?',
        copied: 'Copied',
        accountCreated: 'Account created!',
        saveCredentials_desc: 'Keep your login and password in a safe place.',
        errorTitle: 'Error',
        createError: 'An error occurred while creating the account.',
        validation: {
            name: 'Name must be at least 2 characters.',
            surname: 'Surname must be at least 2 characters.',
            email: 'Please enter a valid email.',
            emergencyContactEmail: 'Please enter a valid emergency contact email.',
            age: 'Age must be a positive number',
            trips: 'Count cannot be negative',
            budget: 'Budget cannot be negative'
        }
    },
    ru: {
        title: 'Регистрация',
        description: 'Создайте новый аккаунт. Обязательные поля отмечены *.',
        successTitle: 'Регистрация прошла успешно!',
        successDescription: 'Используйте эти данные для входа в свой аккаунт. Не забудьте сохранить их в надежном месте.',
        yourLogin: 'Ваш Логин',
        yourPassword: 'Ваш Пароль',
        loginButton: 'Войти',
        nameLabel: 'Имя',
        surnameLabel: 'Фамилия',
        emailLabel: 'Электронная почта',
        emergencyContactEmailLabel: "Email для экстренной связи",
        optionalFieldsTitle: 'Пожалуйста, заполните следующую информацию для лучшего обслуживания (необязательно).',
        genderLabel: 'Пол',
        genderMale: 'Мужской',
        genderFemale: 'Женский',
        genderOther: 'Другой',
        ageLabel: 'Возраст',
        familyLabel: 'Семья (количество детей)',
        familyNone: 'Нет детей',
        familyOne: 'Один ребенок',
        familyMany: 'Больше одного',
        regionLabel: 'Регион проживания',
        tripsPerYearLabel: 'Количество поездок в год',
        avgBudgetLabel: 'Средний годовой бюджет на отпуск (AZN)',
        favDestinationLabel: 'Любимое направление для путешествий',
        vacationTypeLabel: 'Предпочитаемый вид отдыха',
        travelInterestLabel: 'Интерес к путешествиям по своей стране (1-10)',
        createAccountButton: 'Создать аккаунт',
        haveAccount: 'Уже есть аккаунт?',
        copied: 'Скопировано',
        accountCreated: 'Аккаунт создан!',
        saveCredentials_desc: 'Сохраните ваш логин и пароль в надежном месте.',
        errorTitle: 'Ошибка',
        createError: 'Произошла ошибка при создании аккаунта.',
        validation: {
            name: 'Имя должно содержать не менее 2 букв.',
            surname: 'Фамилия должна содержать не менее 2 букв.',
            email: 'Введите действительный email.',
            emergencyContactEmail: 'Введите действительный email для экстренной связи.',
            age: 'Возраст должен быть положительным числом',
            trips: 'Количество не может быть отрицательным',
            budget: 'Бюджет не может быть отрицательным'
        }
    }
};


const createFormSchema = (lang: Lang) => z.object({
  name: z.string().min(2, translations[lang].validation.name),
  surname: z.string().min(2, translations[lang].validation.surname),
  email: z.string().email(translations[lang].validation.email),
  emergencyContactEmail: z.string().email(translations[lang].validation.emergencyContactEmail).optional().or(z.literal('')),
  gender: z.enum(['male', 'female', 'other']).optional(),
  age: z.coerce.number().positive(translations[lang].validation.age).optional().or(z.literal('')),
  family: z.enum(['0', '1', '2+']).optional(),
  region: z.string().optional(),
  trips_per_year: z.coerce.number().min(0, translations[lang].validation.trips).optional().or(z.literal('')),
  avg_budget_per_year: z.coerce.number().min(0, translations[lang].validation.budget).optional().or(z.literal('')),
  favorite_destination: z.string().optional(),
  vacation_type: z.string().optional(),
  travel_interest: z.coerce.number().min(1).max(10).optional().or(z.literal('')),
});


export default function SignupPage() {
  const router = useRouter();
  const { toast } = useToast();
  const firestore = useFirestore();
  const [generatedCredentials, setGeneratedCredentials] = useState<{ login: string; pass: string } | null>(null);
  const [lang, setLang] = useState<Lang>('az');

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
      name: '',
      surname: '',
      email: '',
      emergencyContactEmail: '',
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
    toast({ title: t.copied, description: `${fieldName} ${t.copied.toLowerCase()}.` });
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!firestore) return;
    try {
      const userData = Object.fromEntries(
        Object.entries(values).filter(([_, v]) => v !== '' && v !== undefined)
      );

      const credentials = await createUser(firestore, userData as any);
      setGeneratedCredentials(credentials);
      toast({
        title: t.accountCreated,
        description: t.saveCredentials_desc,
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: t.errorTitle,
        description: error.message || t.createError,
      });
    }
  }
  
  if (generatedCredentials) {
    return (
      <div className="flex flex-col min-h-screen">
        <AppHeader lang={lang} setLang={handleSetLang} />
        <div className="flex flex-1 items-center justify-center bg-muted/40 p-4">
            <Card className="w-full max-w-sm">
            <CardHeader className="text-center">
                <CardTitle className="text-2xl">{t.successTitle}</CardTitle>
                <CardDescription>{t.successDescription}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <Alert>
                <AlertTitle className="font-bold">{t.yourLogin}</AlertTitle>
                <AlertDescription className="flex items-center justify-between">
                    <span className="font-mono">{generatedCredentials.login}</span>
                    <Button variant="ghost" size="icon" onClick={() => copyToClipboard(generatedCredentials.login, 'Login')}>
                        <Copy className="h-4 w-4"/>
                    </Button>
                </AlertDescription>
                </Alert>
                <Alert>
                <AlertTitle className="font-bold">{t.yourPassword}</AlertTitle>
                <AlertDescription className="flex items-center justify-between">
                    <span className="font-mono">{generatedCredentials.pass}</span>
                    <Button variant="ghost" size="icon" onClick={() => copyToClipboard(generatedCredentials.pass, 'Parol')}>
                        <Copy className="h-4 w-4"/>
                    </Button>
                </AlertDescription>
                </Alert>
                <Button asChild className="w-full">
                <Link href="/login">{t.loginButton}</Link>
                </Button>
            </CardContent>
            </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader lang={lang} setLang={handleSetLang} />
      <div className="flex flex-1 items-center justify-center bg-muted/40 p-4">
        <Card className="w-full max-w-2xl my-8">
            <CardHeader className="text-center">
            <CardTitle className="text-2xl">{t.title}</CardTitle>
            <CardDescription>{t.description}</CardDescription>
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
                                <FormLabel>{t.nameLabel} <span className="text-red-500">*</span></FormLabel>
                                <FormControl>
                                <Input placeholder={t.nameLabel} {...field} />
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
                                <FormLabel>{t.surnameLabel} <span className="text-red-500">*</span></FormLabel>
                                <FormControl>
                                <Input placeholder={t.surnameLabel} {...field} />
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
                                <FormLabel>{t.emailLabel} <span className="text-red-500">*</span></FormLabel>
                                <FormControl>
                                <Input type="email" placeholder="email@example.com" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="emergencyContactEmail"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>{t.emergencyContactEmailLabel}</FormLabel>
                                <FormControl>
                                <Input type="email" placeholder="emergency@example.com" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                    </div>

                    <Separator />
                    <p className="text-sm text-muted-foreground">{t.optionalFieldsTitle}</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                            control={form.control}
                            name="gender"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>{t.genderLabel}</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                    <SelectTrigger><SelectValue placeholder="..." /></SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                    <SelectItem value="male">{t.genderMale}</SelectItem>
                                    <SelectItem value="female">{t.genderFemale}</SelectItem>
                                    <SelectItem value="other">{t.genderOther}</SelectItem>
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
                                <FormLabel>{t.ageLabel}</FormLabel>
                                <FormControl><Input type="number" placeholder={t.ageLabel} {...field} onChange={event => field.onChange(+event.target.value)} /></FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                            <FormField
                            control={form.control}
                            name="family"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>{t.familyLabel}</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                    <SelectTrigger><SelectValue placeholder="..." /></SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                    <SelectItem value="0">{t.familyNone}</SelectItem>
                                    <SelectItem value="1">{t.familyOne}</SelectItem>
                                    <SelectItem value="2+">{t.familyMany}</SelectItem>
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
                                <FormLabel>{t.regionLabel}</FormLabel>
                                <FormControl><Input placeholder="..." {...field} /></FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                            <FormField
                            control={form.control}
                            name="trips_per_year"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>{t.tripsPerYearLabel}</FormLabel>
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
                                <FormLabel>{t.avgBudgetLabel}</FormLabel>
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
                                <FormLabel>{t.favDestinationLabel}</FormLabel>
                                <FormControl><Input placeholder="..." {...field} /></FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                            <FormField
                            control={form.control}
                            name="vacation_type"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>{t.vacationTypeLabel}</FormLabel>
                                <FormControl><Input placeholder="..." {...field} /></FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                            <FormField
                            control={form.control}
                            name="travel_interest"
                            render={({ field }) => (
                                <FormItem className="md:col-span-2">
                                <FormLabel>{t.travelInterestLabel}</FormLabel>
                                <FormControl><Input type="number" min="1" max="10" placeholder="8" {...field} onChange={event => field.onChange(+event.target.value)} /></FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                </div>
                <div className='pt-4'>
                    <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                        {form.formState.isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
                        {t.createAccountButton}
                    </Button>
                </div>
                </form>
            </Form>
            <div className="mt-4 text-center text-sm">
                {t.haveAccount}{' '}
                <Link href="/login" className="underline">
                    {t.loginButton}
                </Link>
            </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
