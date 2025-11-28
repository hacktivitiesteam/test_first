'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { useToast } from '@/hooks/use-toast';
import { recommendCountry } from '@/ai/flows/travel-ai-flow';
import { Loader2, Wand2, Sparkles, ArrowRight, X } from 'lucide-react';
import { useFirestore } from '@/firebase';
import { fetchMountainRoutes } from '@/lib/firebase-actions';
import { MountainRoute } from '@/lib/definitions';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

type Lang = 'az' | 'en' | 'ru';

const translations = {
  az: {
    title: 'AI Marşrut Təklifi',
    description: 'Çətinlik səviyyəsi və maraqlarınızı seçin, AI sizin üçün ən uyğun marşrutu təklif etsin.',
    difficulty: 'Çətinlik Səviyyəsi',
    difficultyOptions: { easy: 'Asan', medium: 'Orta', hard: 'Çətin', expert: 'Ekspert' },
    interests: 'Maraqlarınız',
    interestOptions: { waterfall: 'Şəlalə', historical: 'Tarixi', scenic: 'Mənzərəli', lake: 'Göl', forest: 'Meşə' },
    getRecommendation: 'Təklif Al',
    recommendationTitle: 'AI Təklifi',
    recommendationError: 'Təklif alarkən xəta baş verdi.',
    noRoutesError: 'Sistemdə heç bir marşrut tapılmadı. Zəhmət olmasa, daha sonra yenidən cəhd edin.',
    goToRoute: 'Marşruta Keçid',
    tryAgain: 'Yenidən Cəhd Edin',
    validation: {
      difficulty: 'Çətinlik səviyyəsi seçmək məcburidir.',
    }
  },
  en: {
    title: 'AI Route Recommendation',
    description: 'Select difficulty and interests, and let AI suggest the best route for you.',
    difficulty: 'Difficulty Level',
    difficultyOptions: { easy: 'Easy', medium: 'Medium', hard: 'Hard', expert: 'Expert' },
    interests: 'Your Interests',
    interestOptions: { waterfall: 'Waterfall', historical: 'Historical', scenic: 'Scenic', lake: 'Lake', forest: 'Forest' },
    getRecommendation: 'Get Recommendation',
    recommendationTitle: 'AI Recommendation',
    recommendationError: 'An error occurred while getting the recommendation.',
    noRoutesError: 'No routes found in the system. Please try again later.',
    goToRoute: 'Go to Route',
    tryAgain: 'Try Again',
    validation: {
      difficulty: 'Difficulty selection is required.',
    }
  },
  ru: {
    title: 'Рекомендация маршрута от AI',
    description: 'Выберите уровень сложности и интересы, и AI предложит вам лучший маршрут.',
    difficulty: 'Уровень сложности',
    difficultyOptions: { easy: 'Легкий', medium: 'Средний', hard: 'Сложный', expert: 'Эксперт' },
    interests: 'Ваши интересы',
    interestOptions: { waterfall: 'Водопад', historical: 'Исторический', scenic: 'Живописный', lake: 'Озеро', forest: 'Лес' },
    getRecommendation: 'Получить рекомендацию',
    recommendationTitle: 'Рекомендация AI',
    recommendationError: 'Произошла ошибка при получении рекомендации.',
    noRoutesError: 'В системе не найдено маршрутов. Пожалуйста, повторите попытку позже.',
    goToRoute: 'Перейти к маршруту',
    tryAgain: 'Попробовать снова',
    validation: {
      difficulty: 'Выбор сложности обязателен.',
    }
  },
};

const interestsList = ['waterfall', 'historical', 'scenic', 'lake', 'forest'] as const;
type Interest = typeof interestsList[number];

const createFormSchema = (lang: Lang) => z.object({
  difficulty: z.string({ required_error: translations[lang].validation.difficulty }),
  interests: z.array(z.string()).optional(),
});


interface AiRouteRecommenderProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export default function AiRouteRecommender({ isOpen, onOpenChange }: AiRouteRecommenderProps) {
  const [lang, setLang] = useState<Lang>('az');
  const [recommendation, setRecommendation] = useState<{ route: string; reason: string; slug: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [allRoutes, setAllRoutes] = useState<MountainRoute[]>([]);
  
  const { toast } = useToast();
  const firestore = useFirestore();
  const router = useRouter();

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
    if (isOpen && firestore) {
        async function loadRoutes() {
            try {
                const routes = await fetchMountainRoutes(firestore);
                setAllRoutes(routes);
            } catch (e) {
                console.error(e);
            }
        }
        loadRoutes();
    }
  }, [isOpen, firestore]);

  const t = translations[lang];
  const formSchema = createFormSchema(lang);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      interests: [],
    },
  });
  
  const { isSubmitting } = form.formState;
  
  const resetState = () => {
    setRecommendation(null);
    setError(null);
    form.reset();
  }
  
  const handleOpenChange = (open: boolean) => {
    if (!open) {
        resetState();
    }
    onOpenChange(open);
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setError(null);
    setRecommendation(null);
    
    if (allRoutes.length === 0) {
        setError(t.noRoutesError);
        return;
    }

    try {
      const routeNames = allRoutes.map(c => {
          if (lang === 'en' && c.name_en) return c.name_en;
          if (lang === 'ru' && c.name_ru) return c.name_ru;
          return c.name;
      });

      const response = await recommendCountry({ travelStyle: values.difficulty, interests: values.interests, language: lang, countryList: routeNames });
      
      const recommendedRouteName = response.country.trim();
      const foundRoute = allRoutes.find(c => 
          c.name.trim().toLowerCase() === recommendedRouteName.toLowerCase() ||
          (c.name_en && c.name_en.trim().toLowerCase() === recommendedRouteName.toLowerCase()) ||
          (c.name_ru && c.name_ru.trim().toLowerCase() === recommendedRouteName.toLowerCase())
      );

      if (foundRoute) {
        setRecommendation({
          route: response.country,
          reason: response.reason,
          slug: foundRoute.slug,
        });
      } else {
        setError(`${t.recommendationError} The recommended route '${response.country}' could not be found in the database.`);
      }

    } catch (e: any) {
      setError(t.recommendationError);
      toast({
        variant: 'destructive',
        title: 'AI Error',
        description: e.message || t.recommendationError,
      });
    }
  }
  
   const renderContent = () => {
    if (isSubmitting) {
      return (
        <div className="flex flex-col items-center justify-center text-center p-8 space-y-4">
          <Loader2 className="animate-spin h-12 w-12 text-primary" />
          <p className="text-muted-foreground">AI sizin üçün ən yaxşı marşrutu axtarır...</p>
        </div>
      );
    }
    
    if (error) {
         return (
             <div className="p-8 space-y-4">
                <Alert variant="destructive">
                    <Sparkles className="h-4 w-4" />
                    <AlertTitle>Xəta</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
                <Button onClick={resetState} className="w-full">{t.tryAgain}</Button>
            </div>
         )
    }

    if (recommendation) {
      return (
         <div className="p-8 space-y-6">
          <div className="text-center space-y-2">
            <Sparkles className="mx-auto h-10 w-10 text-yellow-500" />
            <h3 className="text-2xl font-bold">{t.recommendationTitle}</h3>
          </div>
          <Alert>
            <AlertTitle className="font-bold text-lg text-primary">{recommendation.route}</AlertTitle>
            <AlertDescription className="mt-2">{recommendation.reason}</AlertDescription>
          </Alert>
          <div className="flex flex-col gap-2">
             <Button asChild className="w-full" size="lg">
                <Link href={`/route/${recommendation.slug}`}>
                    {t.goToRoute}
                    <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
             </Button>
             <Button onClick={resetState} variant="outline" className="w-full">{t.tryAgain}</Button>
          </div>
        </div>
      );
    }

    return (
        <>
            <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
                <Wand2 className="text-primary" /> {t.title}
            </DialogTitle>
            <p className="text-sm text-muted-foreground pt-1">{t.description}</p>
            </DialogHeader>
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
                <FormField
                control={form.control}
                name="difficulty"
                render={({ field }) => (
                    <FormItem className="space-y-3">
                    <FormLabel>{t.difficulty}</FormLabel>
                    <FormControl>
                        <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex flex-col space-y-1"
                        >
                        {Object.entries(t.difficultyOptions).map(([value, label]) => (
                             <FormItem key={value} className="flex items-center space-x-3 space-y-0">
                                <FormControl>
                                    <RadioGroupItem value={value} />
                                </FormControl>
                                <FormLabel className="font-normal">{label}</FormLabel>
                            </FormItem>
                        ))}
                        </RadioGroup>
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                
                <FormField
                control={form.control}
                name="interests"
                render={() => (
                    <FormItem>
                    <div className="mb-4">
                        <FormLabel className="text-base">{t.interests}</FormLabel>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                    {interestsList.map((interest) => (
                        <FormField
                        key={interest}
                        control={form.control}
                        name="interests"
                        render={({ field }) => {
                            return (
                            <FormItem
                                key={interest}
                                className="flex flex-row items-start space-x-3 space-y-0"
                            >
                                <FormControl>
                                <Checkbox
                                    checked={field.value?.includes(interest)}
                                    onCheckedChange={(checked) => {
                                    return checked
                                        ? field.onChange([...(field.value || []), interest])
                                        : field.onChange(
                                            field.value?.filter(
                                            (value) => value !== interest
                                            )
                                        )
                                    }}
                                />
                                </FormControl>
                                <FormLabel className="font-normal">
                                    {t.interestOptions[interest as Interest]}
                                </FormLabel>
                            </FormItem>
                            )
                        }}
                        />
                    ))}
                    </div>
                    <FormMessage />
                    </FormItem>
                )}
                />
                
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                    <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Təklif alınır...
                    </>
                ) : (
                    t.getRecommendation
                )}
                </Button>
            </form>
            </Form>
        </>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent>
        {renderContent()}
      </DialogContent>
    </Dialog>
  );
}
