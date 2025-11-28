'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useFirestore, useMemoFirebase } from '@/firebase';
import { useUser } from '@/context/user-provider';
import { doc, onSnapshot, updateDoc, DocumentReference, GeoPoint } from 'firebase/firestore';
import type { HikeSession } from '@/lib/definitions';
import AppHeader from '@/components/app/app-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Share2, Compass, Check, XCircle, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { deleteHikeSession } from '@/lib/firebase-actions';

export default function HikeTrackingPage() {
  const params = useParams();
  const router = useRouter();
  const hikeId = params.hikeId as string;
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  const [session, setSession] = useState<HikeSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [isCopied, setIsCopied] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isEndingHike, setIsEndingHike] = useState(false);

  const watchId = useRef<number | null>(null);

  const hikeDocRef = useMemoFirebase(() => {
    if (!firestore || !hikeId) return null;
    return doc(firestore, 'hikeSessions', hikeId) as DocumentReference<HikeSession>;
  }, [firestore, hikeId]);

  useEffect(() => {
    if (!hikeDocRef) return;

    setLoading(true);
    const unsubscribe = onSnapshot(hikeDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        // Handle case where location might be null initially
        const location = data.location instanceof GeoPoint
            ? { latitude: data.location.latitude, longitude: data.location.longitude }
            : (data.location || { latitude: 0, longitude: 0 }); // Provide a default if location is null

        setSession({ id: docSnap.id, ...data, location } as HikeSession);
      } else {
        setSession(null);
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching hike session:", error);
      toast({ variant: 'destructive', title: 'Xəta', description: 'Yürüş məlumatlarını yükləmək mümkün olmadı.' });
      setLoading(false);
    });

    return () => unsubscribe();
  }, [hikeDocRef, toast]);

  useEffect(() => {
    const isOwner = session && user && session.userId === user.id;

    if (!isOwner) {
        if (watchId.current !== null) {
            navigator.geolocation.clearWatch(watchId.current);
            watchId.current = null;
        }
        return;
    }

    // Start watching location only if the user is the owner
    if ('geolocation' in navigator) {
      setLocationError(null);
      watchId.current = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setLocationError(null);
          if (hikeDocRef) {
            updateDoc(hikeDocRef, { location: new GeoPoint(latitude, longitude) });
          }
        },
        (error) => {
          console.error('Error watching position:', error);
          if (error.code === error.PERMISSION_DENIED) {
            setLocationError("Məkan paylaşımına icazə verilmədi. Canlı izləmə üçün bu icazə vacibdir.");
          } else {
            setLocationError("Məkanınızı müəyyən etmək mümkün olmadı. Zəhmət olmasa, GPS siqnalınızı yoxlayın.");
          }
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
        setLocationError("Brauzeriniz məkan izləmə funksiyasını dəstəkləmir.");
    }

    return () => {
      if (watchId.current !== null) {
        navigator.geolocation.clearWatch(watchId.current);
      }
    };
  }, [hikeDocRef, user, session]); // Re-run when session or user changes

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setIsCopied(true);
    toast({ title: 'Link Kopyalandı', description: 'Yürüş izləmə linki yaddaşa kopyalandı.' });
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleEndHike = async () => {
    if (hikeDocRef && firestore) {
      setIsEndingHike(true);
      try {
        await deleteHikeSession(firestore, hikeDocRef.id);
        
        toast({ title: 'Yürüş Bitdi', description: 'Yürüş sessiyanız uğurla dayandırıldı.' });

        router.push('/home');

      } catch (error) {
        toast({ variant: 'destructive', title: 'Xəta', description: 'Yürüşü dayandırmaq mümkün olmadı.' });
        setIsEndingHike(false);
      }
    }
  };
  
  const mapUrl = session && session.location?.latitude
    ? `https://www.openstreetmap.org/export/embed.html?layer=mapnik&marker=${session.location.latitude},${session.location.longitude}`
    : '';


  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }
  
  if (!session && !loading) {
    return (
        <>
            <AppHeader />
            <main className="container mx-auto flex min-h-[90vh] items-center justify-center p-4">
                 <Card className="w-full max-w-lg text-center shadow-lg">
                     <CardHeader>
                        <Compass className="mx-auto h-12 w-12 text-primary" />
                        <CardTitle>Yürüş Bitib</CardTitle>
                        <CardDescription>Bu yürüş sessiyası artıq mövcud deyil.</CardDescription>
                    </CardHeader>
                    <CardFooter>
                         <Button onClick={() => router.push('/home')} className="w-full">
                            Ana Səhifəyə Qayıt
                        </Button>
                    </CardFooter>
                 </Card>
            </main>
        </>
    )
  }

  const isOwner = user && session && user.id === session.userId;

  return (
    <>
      <AppHeader />
       <Button
            className="fixed bottom-6 right-6 z-50 rounded-full h-16 w-16 bg-red-600 text-white hover:bg-red-700 shadow-lg animate-pulse"
            onClick={() => alert('SOS signal sent (simulation)!')}
            aria-label="SOS Emergency Button"
        >
            <AlertTriangle className="h-8 w-8" />
        </Button>
      <main className="container mx-auto flex min-h-[90vh] items-center justify-center p-4">
        <Card className="w-full max-w-lg text-center shadow-lg">
          <CardHeader>
            <Compass className="mx-auto h-12 w-12 text-primary" />
            <CardTitle className="text-2xl font-bold">Canlı İzləmə</CardTitle>
            <CardDescription>
              {isOwner ? 'Sizin canlı məkanınız paylaşılır.' : 'Bir dostunuzun yürüşünü izləyirsiniz.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="aspect-video w-full overflow-hidden rounded-lg border">
                {session && mapUrl && session.location?.latitude !== 0 ? (
                     <iframe
                        key={hikeId} 
                        width="100%"
                        height="100%"
                        frameBorder="0"
                        scrolling="no"
                        marginHeight={0}
                        marginWidth={0}
                        src={mapUrl}
                        title="Canlı Məkan Xəritəsi"
                    ></iframe>
                ) : (
                    <div className='w-full h-full flex items-center justify-center bg-muted'>
                        <div className="text-center">
                            <Loader2 className='h-8 w-8 animate-spin text-muted-foreground mb-2 mx-auto' />
                            <p className="text-muted-foreground">Məkan təyin edilir...</p>
                        </div>
                    </div>
                )}
            </div>
             <div className="rounded-lg bg-muted p-3">
              <div className="grid grid-cols-2 gap-2 text-center">
                <div>
                  <p className="text-sm text-muted-foreground">Enlik (Latitude)</p>
                  <p className="text-lg font-mono">{session?.location?.latitude?.toFixed(6) ?? 'Gözlənilir...'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Uzunluq (Longitude)</p>
                  <p className="text-lg font-mono">{session?.location?.longitude?.toFixed(6) ?? 'Gözlənilir...'}</p>
                </div>
              </div>
            </div>
            {isOwner && locationError && (
                 <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Məkan Xətası</AlertTitle>
                    <AlertDescription>
                        {locationError}
                    </AlertDescription>
                </Alert>
            )}
          </CardContent>
          <CardFooter className="flex flex-col gap-3">
             <Button onClick={handleShare} className="w-full">
                {isCopied ? <Check className="mr-2" /> : <Share2 className="mr-2" />}
                {isCopied ? 'Kopyalandı!' : 'Linki Paylaş'}
            </Button>
            {isOwner && (
                 <Button onClick={handleEndHike} variant="destructive" className="w-full" disabled={isEndingHike}>
                    {isEndingHike ? <Loader2 className="mr-2 animate-spin"/> : <XCircle className="mr-2"/>}
                    Yürüşü Bitir
                </Button>
            )}
          </CardFooter>
        </Card>
      </main>
    </>
  );
}
