'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { fetchMountainRoutes } from '@/lib/firebase-actions';
import type { MountainRoute } from '@/lib/definitions';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { ArrowRight, Mountain, Compass, Search, AlertCircle, Check } from 'lucide-react';
import AppHeader from '@/components/app/app-header';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useAuth } from '@/firebase';
import { signInAnonymously } from 'firebase/auth';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { useReadingMode } from '@/components/app/reading-mode-provider';
import { cn } from '@/lib/utils';
import { useAnimation } from '@/components/app/animation-provider';
import { useUser } from '@/context/user-provider';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';


function AvailableRoutes({ routes, loading, lang, onRouteClick }: { routes: MountainRoute[], loading: boolean, lang: 'az' | 'en' | 'ru', onRouteClick: (href: string) => void }) {
  const { isReadingMode, speakText } = useReadingMode();

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-48 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (routes.length === 0) {
    return null; // Don't show the section if there are no routes
  }
  
  const t = {
      az: 'Mövcud Marşrutlar',
      en: 'Available Routes',
      ru: 'Доступные маршруты',
  };

  const handleSpeak = (text: string) => {
    speakText(text, lang === 'az' ? 'tr-TR' : `${lang}-${lang.toUpperCase()}`);
  }

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    onRouteClick(href);
  };


  return (
    <div>
      <h2 className={cn("text-2xl font-bold mb-6 text-center", isReadingMode && 'cursor-pointer hover:bg-muted/50')} onMouseEnter={() => handleSpeak(t[lang])}>{t[lang]}</h2>
       <Carousel
        opts={{
          align: "start",
          loop: routes.length > 3,
        }}
        className="w-full max-w-5xl mx-auto"
      >
        <CarouselContent>
          {routes.map((route) => {
            const routeName = (lang === 'en' && route.name_en) ? route.name_en : (lang === 'ru' && route.name_ru) ? route.name_ru : route.name;
            const href = `/route/${route.slug}`;
            return (
            <CarouselItem key={route.id} className="md:basis-1/2 lg:basis-1/3">
              <div className="p-1 h-full">
                <a href={href} onClick={(e) => handleClick(e, href)}>
                    <Card className="h-48 overflow-hidden relative group transition-transform duration-300 hover:-translate-y-1 hover:scale-[1.02]">
                        <Image
                            src={route.imageUrl}
                            alt={routeName}
                            fill
                            className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center p-2">
                            <h3 className="font-semibold text-center text-2xl text-white">{routeName}</h3>
                        </div>
                    </Card>
                </a>
              </div>
            </CarouselItem>
          )})}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  );
}

function SearchSection({ routes, loading, lang, onRouteClick }: { routes: MountainRoute[], loading: boolean, lang: 'az' | 'en' | 'ru', onRouteClick: (href: string) => void }) {
  const { isReadingMode, speakText } = useReadingMode();
  const [selectedRoute, setSelectedRoute] = useState('');
  const [error, setError] = useState('');

  const handleGo = () => {
    if (selectedRoute) {
      onRouteClick(`/route/${selectedRoute}`);
    } else {
      setError(t.error);
    }
  };

  const t = {
    az: {
        title: 'Macəraya Başla',
        placeholder: 'Zirvə axtar və ya seç...',
        go: 'Kəşf Et',
        error: 'Zəhmət olmasa, bir marşrut seçin.',
        no_routes_title: 'Hələ Heç Bir Marşrut Əlavə Edilməyib',
        no_routes_desc: 'Yeni macəralar üçün admin panelindən marşrutlar əlavə edin.'
    },
    en: {
        title: 'Start Your Adventure',
        placeholder: 'Search or select a peak...',
        go: 'Discover',
        error: 'Please select a route.',
        no_routes_title: 'No Routes Added Yet',
        no_routes_desc: 'Add routes from the admin panel for new adventures.'
    },
    ru: {
        title: 'Начните свое приключение',
        placeholder: 'Найдите или выберите вершину...',
        go: 'Исследовать',
        error: 'Пожалуйста, выберите маршрут.',
        no_routes_title: 'Маршруты еще не добавлены',
        no_routes_desc: 'Добавьте маршруты в админ-панели для новых приключений.'
    }
  }[lang];

  const handleSpeak = (text: string) => {
    speakText(text, lang === 'az' ? 'tr-TR' : `${lang}-${lang.toUpperCase()}`);
  }

  if (loading) {
    return (
      <Card className="p-8 bg-card/50 border-border/50">
        <Skeleton className="w-1/2 h-8 mx-auto mb-4" />
        <Skeleton className="w-full h-10" />
      </Card>
    );
  }

  if (routes.length === 0) {
    return (
      <Card className="p-8 text-center bg-card/50 border-border/50" onMouseEnter={() => handleSpeak(`${t.no_routes_title}. ${t.no_routes_desc}`)}>
          <Compass className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-xl font-bold">{t.no_routes_title}</h3>
          <p className="text-muted-foreground mt-2">{t.no_routes_desc}</p>
      </Card>
    );
  }

  return (
    <Card className="p-8 bg-card/50 border-border/50">
        <div className="flex items-center gap-4 mb-4" onMouseEnter={() => handleSpeak(t.title)}>
             <Search className="h-8 w-8 text-primary" />
             <h3 className={cn("text-2xl font-bold", isReadingMode && 'cursor-pointer')}>{t.title}</h3>
        </div>
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <Select onValueChange={setSelectedRoute}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder={t.placeholder} />
          </SelectTrigger>
          <SelectContent>
            {routes.map((route) => {
              const routeName = (lang === 'en' && route.name_en) ? route.name_en : (lang === 'ru' && route.name_ru) ? route.name_ru : route.name;
              return (
              <SelectItem key={route.id} value={route.slug}>
                {routeName}
              </SelectItem>
            )})}
          </SelectContent>
        </Select>
        <Button onClick={handleGo} className="w-full sm:w-auto">
          {t.go} <ArrowRight className="ml-2" />
        </Button>
      </div>
      {error && <p className="text-destructive text-sm mt-2 text-center">{error}</p>}
    </Card>
  );
}

export default function HomePage() {
  const [routes, setRoutes] = useState<MountainRoute[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const firestore = useFirestore();
  const auth = useAuth();
  const { user: firebaseUser, isUserLoading: isFirebaseUserLoading } = useAuth();
  const [lang, setLang] = useState<'az' | 'en' | 'ru'>('az');
  const [emailSent, setEmailSent] = useState(false);
  const router = useRouter();
  const { isReadingMode, speakText } = useReadingMode();
  const { triggerAnimation } = useAnimation();
  const { user } = useUser();

  useEffect(() => {
    const savedLang = localStorage.getItem('app-lang') as 'az' | 'en' | 'ru' | null;
    if (savedLang) {
      setLang(savedLang);
    }
  }, []);

  const handleSetLang = (newLang: 'az' | 'en' | 'ru') => {
    setLang(newLang);
    localStorage.setItem('app-lang', newLang);
  };
  
  useEffect(() => {
    if (!isFirebaseUserLoading && firebaseUser === null) {
      signInAnonymously(auth).catch((error) => {
        console.error("Anonymous sign-in failed:", error);
        toast({
          variant: "destructive",
          title: "Authentication Failed",
          description: "Could not sign in anonymously. Some features may not work.",
        });
      });
    }
  }, [firebaseUser, isFirebaseUserLoading, toast, auth]);

  useEffect(() => {
    async function getRoutes() {
      if(!firestore) return;
      setLoading(true);
      try {
        const routeList = await fetchMountainRoutes(firestore);
        setRoutes(routeList);
      } catch (error) {
        console.error("Failed to fetch routes:", error);
        toast({
          variant: "destructive",
          title: "Error fetching routes",
          description: "Could not load the list of mountain routes.",
        });
      } finally {
        setLoading(false);
      }
    }
    getRoutes();
  }, [firestore, toast]);
  
  const handleRouteClick = (href: string) => {
    triggerAnimation({ icon: Mountain, onAnimationEnd: () => router.push(href) });
  };
  
  const handleTestEmail = () => {
    window.location.href = 'mailto:huseynlinicat2010@gmail.com?subject=Test%20Email&body=This%20is%20a%20test%20email%20from%20Zirvə%20Yoldaşı.';
    setEmailSent(true);
  };

  const t = {
      az: { title: 'Zirvələri Kəşf Edin', subtitle: '"Zirvə Yoldaşı" ilə Azərbaycanın füsunkar dağlarına təhlükəsiz səyahət edin.', completeProfile: 'Profilinizi tamamlayın!', completeProfileDesc: 'Daha yaxşı təkliflər almaq üçün profil məlumatlarınızı doldurun.' },
      en: { title: 'Discover the Peaks', subtitle: 'Safely travel to the fascinating mountains of Azerbaijan with "Peak Pal".', completeProfile: 'Complete your profile!', completeProfileDesc: 'Fill in your profile information to get better recommendations.' },
      ru: { title: 'Откройте для себя вершины', subtitle: 'Безопасно путешествуйте по очаровательным горам Азербайджана с "Peak Pal".', completeProfile: 'Заполните свой профиль!', completeProfileDesc: 'Заполните информацию о своем профиле, чтобы получать лучшие рекомендации.' },
  }[lang];

  const handleSpeak = (text: string) => {
    speakText(text, lang === 'az' ? 'tr-TR' : `${lang}-${lang.toUpperCase()}`);
  }

  const showProfileCompletionNotice = user && !user.profileComplete;

  return (
    <>
      <AppHeader lang={lang} setLang={handleSetLang} />
      <main className="container mx-auto px-4 py-12 space-y-16">
        {showProfileCompletionNotice && (
          <Alert className="mb-8 border-primary/50 bg-primary/5">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle className="font-semibold text-primary">{t.completeProfile}</AlertTitle>
            <AlertDescription className="text-muted-foreground">
                {t.completeProfileDesc}
                <Link href="/profile" className="font-bold underline ml-2">İndi Başla</Link>
            </AlertDescription>
          </Alert>
        )}
        <div className={cn("text-center max-w-3xl mx-auto", isReadingMode && 'cursor-pointer hover:bg-muted/50')} onMouseEnter={() => handleSpeak(`${t.title}. ${t.subtitle}`)}>
          <h1 className="text-4xl font-extrabold tracking-tight lg:text-6xl text-primary">
            {t.title}
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            {t.subtitle}
          </p>
        </div>
        
        <AvailableRoutes routes={routes} loading={loading} lang={lang} onRouteClick={handleRouteClick} />

        <SearchSection routes={routes} loading={loading} lang={lang} onRouteClick={handleRouteClick} />

        <div className="text-center">
            <Button onClick={handleTestEmail} variant="secondary" disabled={emailSent}>
                {emailSent ? (
                    <>
                        <Check className="mr-2" />
                        Göndərildi!
                    </>
                ) : (
                    'Test E-poçtu Göndər'
                )}
            </Button>
        </div>
      </main>
    </>
  );
}
