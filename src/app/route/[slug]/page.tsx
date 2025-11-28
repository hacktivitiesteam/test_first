'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { getMountainRouteBySlug, createHikeSession } from '@/lib/firebase-actions';
import type { MountainRoute } from '@/lib/definitions';
import { useFirestore } from '@/firebase';
import AppHeader from '@/components/app/app-header';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Clock, Mountain, MapPin, TrendingUp, Shield, Layers, Calendar, Droplet, Bus, Building, AlertTriangle, PlayCircle, Info, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useReadingMode } from '@/components/app/reading-mode-provider';
import { useUser } from '@/context/user-provider';

const difficultyColors = {
  easy: 'bg-green-500',
  medium: 'bg-yellow-500',
  hard: 'bg-red-500',
  expert: 'bg-black',
};

type Lang = 'az' | 'en' | 'ru';

const translations = {
  az: {
    back: 'Bütün Marşrutlara Qayıt',
    loading: 'Marşrut məlumatları yüklənir...',
    notFound: 'Belə bir marşrut tapılmadı.',
    error: 'Marşrutu yükləmək mümkün olmadı.',
    keyMetrics: 'Əsas Göstəricilər',
    distance: 'Məsafə',
    elevation: 'Yüksəklik',
    duration: 'Müddət',
    difficulty: 'Çətinlik',
    region: 'Region',
    logistics: 'Logistika və Məlumat',
    bestSeason: 'Ən Yaxşı Mövsüm',
    waterSources: 'Su Mənbələri',
    transport: 'Nəqliyyat',
    guesthouse: 'Ən Yaxın Qonaq Evi',
    description: 'Təsvir',
    startHike: 'Yürüşə Başla',
    startingHike: 'Yürüş başlayır...',
    sos: 'SOS',
    map: 'Xəritədə Bax',
    gpx: 'GPX Yüklə',
    loginPrompt: 'Bu funksiyanı istifadə etmək üçün daxil olmalısınız.',
    locationError: 'Məkan icazəsi alınmadı. Bu funksiya üçün məkan icazəsi vacibdir.',
    hikeStartError: 'Yürüşü başlatmaq mümkün olmadı.',
  },
  en: {
    back: 'Back to All Routes',
    loading: 'Loading route data...',
    notFound: 'Route not found.',
    error: 'Failed to load route.',
    keyMetrics: 'Key Metrics',
    distance: 'Distance',
    elevation: 'Elevation Gain',
    duration: 'Duration',
    difficulty: 'Difficulty',
    region: 'Region',
    logistics: 'Logistics & Info',
    bestSeason: 'Best Season',
    waterSources: 'Water Sources',
    transport: 'Transport',
    guesthouse: 'Nearest Guesthouse',
    description: 'Description',
    startHike: 'Start Hike',
    startingHike: 'Starting hike...',
    sos: 'SOS',
    map: 'View on Map',
    gpx: 'Download GPX',
    loginPrompt: 'You must be logged in to use this feature.',
    locationError: 'Location permission was not granted. Location access is required for this feature.',
    hikeStartError: 'Failed to start the hike.',
  },
  ru: {
    back: 'Назад ко всем маршрутам',
    loading: 'Загрузка данных о маршруте...',
    notFound: 'Маршрут не найден.',
    error: 'Не удалось загрузить маршрут.',
    keyMetrics: 'Ключевые показатели',
    distance: 'Расстояние',
    elevation: 'Набор высоты',
    duration: 'Продолжительность',
    difficulty: 'Сложность',
    logistics: 'Логистика и информация',
    bestSeason: 'Лучший сезон',
    waterSources: 'Источники воды',
    transport: 'Транспорт',
    guesthouse: 'Ближайший гостевой дом',
    description: 'Описание',
    startHike: 'Начать поход',
    startingHike: 'Поход начинается...',
    sos: 'SOS',
    map: 'Посмотреть на карте',
    gpx: 'Скачать GPX',
    loginPrompt: 'Вы должны быть авторизованы, чтобы использовать эту функцию.',
    locationError: 'Разрешение на доступ к местоположению не было получено. Для этой функции требуется доступ к местоположению.',
    hikeStartError: 'Не удалось начать поход.',
  }
};


export default function RouteDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  const [route, setRoute] = useState<MountainRoute | null>(null);
  const [loading, setLoading] = useState(true);
  const [isStartingHike, setIsStartingHike] = useState(false);
  const firestore = useFirestore();
  const { toast } = useToast();
  const [lang, setLang] = useState<Lang>('az');
  const { isReadingMode, speakText } = useReadingMode();
  const { user } = useUser();

  useEffect(() => {
    const savedLang = localStorage.getItem('app-lang') as Lang | null;
    if (savedLang) setLang(savedLang);

     const handleStorageChange = () => {
      const newLang = localStorage.getItem('app-lang') as Lang | null;
      if (newLang) setLang(newLang);
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('app-lang-change', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('app-lang-change', handleStorageChange);
    };
  }, []);

  const t = translations[lang];

  const handleStartHike = () => {
    if (!user) {
        toast({
            variant: 'destructive',
            title: 'Giriş Tələb Olunur',
            description: t.loginPrompt,
        });
        router.push(`/login?redirect_url=${window.location.pathname}`);
        return;
    }
    
    setIsStartingHike(true);
    
    if (!navigator.geolocation) {
        toast({ variant: 'destructive', title: 'Xəta', description: 'Brauzeriniz məkan funksiyasını dəstəkləmir.' });
        setIsStartingHike(false);
        return;
    }

    // Request location permission
    navigator.geolocation.getCurrentPosition(async (position) => {
        const { latitude, longitude } = position.coords;

        try {
            if (!firestore) throw new Error('Firestore not available');
            const hikeId = await createHikeSession(firestore, user.id, slug, { latitude, longitude });
            router.push(`/hike/${hikeId}`);
        } catch (error) {
             toast({ variant: 'destructive', title: t.hikeStartError, description: (error as Error).message });
             setIsStartingHike(false);
        }

    }, (error) => {
        toast({ variant: 'destructive', title: 'Xəta', description: t.locationError });
        setIsStartingHike(false);
    });
  };

  useEffect(() => {
    if (!firestore || !slug) return;

    async function fetchRoute() {
      setLoading(true);
      try {
        const routeData = await getMountainRouteBySlug(firestore, slug);
        setRoute(routeData);
      } catch (error) {
        toast({ variant: 'destructive', title: t.error, description: (error as Error).message });
      } finally {
        setLoading(false);
      }
    }

    fetchRoute();
  }, [firestore, slug, toast, t.error]);
  
  const handleSpeak = (text: string | undefined) => {
    if (text) speakText(text, lang === 'az' ? 'tr-TR' : `${lang}-${lang.toUpperCase()}`);
  }

  if (loading) {
    return (
      <>
        <AppHeader lang={lang} setLang={setLang} />
        <main className="container mx-auto px-4 py-8">
            <div className="space-y-6">
                <Skeleton className="h-8 w-1/3" />
                <Skeleton className="h-72 w-full" />
                <div className="grid md:grid-cols-2 gap-6">
                    <Skeleton className="h-64 w-full" />
                    <Skeleton className="h-64 w-full" />
                </div>
            </div>
        </main>
      </>
    )
  }

  if (!route) {
    return (
      <>
        <AppHeader lang={lang} setLang={setLang} />
        <main className="container mx-auto px-4 py-8 text-center">
            <p>{t.notFound}</p>
             <Link href="/home">
                <Button variant="link">{t.back}</Button>
             </Link>
        </main>
      </>
    );
  }
  
  const routeName = (lang === 'en' && route.name_en) ? route.name_en : (lang === 'ru' && route.name_ru) ? route.name_ru : route.name;
  const routeDescription = (lang === 'en' && route.description_en) ? route.description_en : (lang === 'ru' && route.description_ru) ? route.description_ru : route.description;

  return (
    <>
      <AppHeader lang={lang} setLang={setLang} />
       <Button
            className="fixed bottom-6 right-6 z-50 rounded-full h-16 w-16 bg-red-600 text-white hover:bg-red-700 shadow-lg animate-pulse"
            onClick={() => alert('SOS signal sent (simulation)!')}
            aria-label="SOS Emergency Button"
        >
            <AlertTriangle className="h-8 w-8" />
        </Button>
      <main className="container mx-auto px-4 py-8">
        <Link href="/home" className={cn("inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6", isReadingMode && 'cursor-pointer')} onMouseEnter={() => handleSpeak(t.back)}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t.back}
        </Link>
        
        <div className="relative h-72 md:h-96 w-full overflow-hidden rounded-2xl mb-8 shadow-lg">
            <Image
                src={route.imageUrl}
                alt={routeName}
                fill
                className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-8">
                <h1 className={cn("text-4xl md:text-6xl font-extrabold text-white tracking-tight", isReadingMode && 'cursor-pointer')} onMouseEnter={() => handleSpeak(routeName)}>{routeName}</h1>
                <p className={cn("flex items-center gap-2 text-xl text-white/90 mt-2", isReadingMode && 'cursor-pointer')} onMouseEnter={() => handleSpeak(`${t.region}: ${route.region}`)}>
                    <MapPin className="h-5 w-5" />
                    {route.region}
                </p>
            </div>
        </div>

         <div className="mb-8 flex flex-col sm:flex-row gap-4">
            <Button size="lg" className="flex-1" onClick={handleStartHike} disabled={isStartingHike}>
                {isStartingHike ? <Loader2 className="mr-2 animate-spin"/> : <PlayCircle className="mr-2"/>} 
                {isStartingHike ? t.startingHike : t.startHike}
            </Button>
         </div>

        <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
                <Card onMouseEnter={() => handleSpeak(t.description)}>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-2xl"><Mountain className="h-6 w-6"/> {t.description}</CardTitle>
                    </CardHeader>
                    <CardContent className="prose prose-stone dark:prose-invert max-w-none text-muted-foreground">
                        <p className={cn(isReadingMode && 'cursor-pointer')} onMouseEnter={() => handleSpeak(routeDescription)}>{routeDescription}</p>
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-8">
                <Card onMouseEnter={() => handleSpeak(t.keyMetrics)}>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-2xl"><Layers className="h-6 w-6"/>{t.keyMetrics}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between" onMouseEnter={() => handleSpeak(`${t.distance}: ${route.distance} km`)}>
                            <div className="flex items-center gap-3 text-muted-foreground"><TrendingUp/><span>{t.distance}</span></div>
                            <span className="font-bold">{route.distance} km</span>
                        </div>
                        <div className="flex items-center justify-between" onMouseEnter={() => handleSpeak(`${t.elevation}: ${route.elevationGain} m`)}>
                             <div className="flex items-center gap-3 text-muted-foreground"><TrendingUp/><span>{t.elevation}</span></div>
                            <span className="font-bold">{route.elevationGain} m</span>
                        </div>
                         <div className="flex items-center justify-between" onMouseEnter={() => handleSpeak(`${t.duration}: ${route.duration}`)}>
                            <div className="flex items-center gap-3 text-muted-foreground"><Clock/><span>{t.duration}</span></div>
                            <span className="font-bold">{route.duration}</span>
                        </div>
                        <div className="flex items-center justify-between" onMouseEnter={() => handleSpeak(`${t.difficulty}: ${route.difficulty}`)}>
                            <div className="flex items-center gap-3 text-muted-foreground"><Shield/><span>{t.difficulty}</span></div>
                            <Badge className={cn("capitalize text-white", difficultyColors[route.difficulty])}>{route.difficulty}</Badge>
                        </div>
                    </CardContent>
                </Card>
                 <Card onMouseEnter={() => handleSpeak(t.logistics)}>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-2xl"><Info className="h-6 w-6"/>{t.logistics}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-start justify-between" onMouseEnter={() => handleSpeak(`${t.bestSeason}: ${route.bestSeason.join(', ')}`)}>
                            <div className="flex items-center gap-3 text-muted-foreground"><Calendar/><span>{t.bestSeason}</span></div>
                            <span className="font-bold text-right">{route.bestSeason.join(', ')}</span>
                        </div>
                         {route.waterSources && <div className="flex items-start justify-between" onMouseEnter={() => handleSpeak(`${t.waterSources}: ${route.waterSources}`)}><div className="flex items-center gap-3 text-muted-foreground"><Droplet/><span>{t.waterSources}</span></div><span className="font-bold text-right">{route.waterSources}</span></div>}
                         {route.transportLinks && <div className="flex items-start justify-between" onMouseEnter={() => handleSpeak(`${t.transport}: ${route.transportLinks}`)}><div className="flex items-center gap-3 text-muted-foreground"><Bus/><span>{t.transport}</span></div><span className="font-bold text-right">{route.transportLinks}</span></div>}
                         {route.nearestGuesthouse && <div className="flex items-start justify-between" onMouseEnter={() => handleSpeak(`${t.guesthouse}: ${route.nearestGuesthouse}`)}><div className="flex items-center gap-3 text-muted-foreground"><Building/><span>{t.guesthouse}</span></div><span className="font-bold text-right">{route.nearestGuesthouse}</span></div>}
                    </CardContent>
                </Card>
            </div>
        </div>
      </main>
    </>
  );
}
