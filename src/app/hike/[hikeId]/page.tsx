'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useFirestore, useMemoFirebase } from '@/firebase';
import { useUser } from '@/context/user-provider';
import { doc, onSnapshot, updateDoc, deleteDoc, DocumentReference } from 'firebase/firestore';
import type { HikeSession } from '@/lib/definitions';
import AppHeader from '@/components/app/app-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Share2, Compass, Link as LinkIcon, Check, XCircle } from 'lucide-react';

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

  const watchId = useRef<number | null>(null);

  // Memoize the document reference
  const hikeDocRef = useMemoFirebase(() => {
    if (!firestore || !hikeId) return null;
    return doc(firestore, 'hikeSessions', hikeId) as DocumentReference<HikeSession>;
  }, [firestore, hikeId]);

  // Effect for real-time location updates from Firestore
  useEffect(() => {
    if (!hikeDocRef) return;

    setLoading(true);
    const unsubscribe = onSnapshot(hikeDocRef, (docSnap) => {
      if (docSnap.exists()) {
        setSession({ id: docSnap.id, ...docSnap.data() } as HikeSession);
      } else {
        setSession(null);
        toast({ variant: 'destructive', title: 'Yürüş bitib', description: 'Bu yürüş sessiyası dayandırılıb.' });
        router.push('/home');
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching hike session:", error);
      toast({ variant: 'destructive', title: 'Xəta', description: 'Yürüş məlumatlarını yükləmək mümkün olmadı.' });
      setLoading(false);
    });

    return () => unsubscribe();
  }, [hikeDocRef, router, toast]);

  // Effect for tracking and updating user's location
  useEffect(() => {
    if (!hikeDocRef || !user || (session && session.userId !== user.id)) {
        // Stop watching if the session doesn't belong to the current user
        if (watchId.current !== null) {
            navigator.geolocation.clearWatch(watchId.current);
            watchId.current = null;
        }
        return;
    }

    if (navigator.geolocation && session?.userId === user.id) {
      watchId.current = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          if (hikeDocRef) {
            updateDoc(hikeDocRef, { latitude, longitude });
          }
        },
        (error) => {
          console.error('Error watching position:', error);
          toast({ variant: 'destructive', title: 'Məkan Xətası', description: 'Məkanınızı izləmək mümkün olmadı.' });
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    }

    return () => {
      if (watchId.current !== null) {
        navigator.geolocation.clearWatch(watchId.current);
      }
    };
  }, [hikeDocRef, user, session, toast]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setIsCopied(true);
    toast({ title: 'Link Kopyalandı', description: 'Yürüş izləmə linki yaddaşa kopyalandı.' });
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleEndHike = async () => {
    if (hikeDocRef) {
      try {
        await deleteDoc(hikeDocRef);
        toast({ title: 'Yürüş Bitdi', description: 'Yürüş sessiyanız uğurla dayandırıldı.' });
        router.push('/home');
      } catch (error) {
        toast({ variant: 'destructive', title: 'Xəta', description: 'Yürüşü dayandırmaq mümkün olmadı.' });
      }
    }
  };
  
  const mapUrl = session 
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${session.longitude-0.005},${session.latitude-0.005},${session.longitude+0.005},${session.latitude+0.005}&layer=mapnik&marker=${session.latitude},${session.longitude}`
    : '';


  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }
  
  const isOwner = user && session && user.id === session.userId;

  return (
    <>
      <AppHeader />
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
                {session ? (
                     <iframe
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
                    <Skeleton className='w-full h-full' />
                )}
            </div>
             <div className="rounded-lg bg-muted p-3">
              <div className="grid grid-cols-2 gap-2 text-center">
                <div>
                  <p className="text-sm text-muted-foreground">Enlik (Latitude)</p>
                  <p className="text-lg font-mono">{session?.latitude.toFixed(6) ?? '...'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Uzunluq (Longitude)</p>
                  <p className="text-lg font-mono">{session?.longitude.toFixed(6) ?? '...'}</p>
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-3">
             <Button onClick={handleShare} className="w-full">
                {isCopied ? <Check className="mr-2" /> : <Share2 className="mr-2" />}
                {isCopied ? 'Kopyalandı!' : 'Linki Paylaş'}
            </Button>
            {isOwner && (
                 <Button onClick={handleEndHike} variant="destructive" className="w-full">
                    <XCircle className="mr-2"/> Yürüşü Bitir
                </Button>
            )}
          </CardFooter>
        </Card>
      </main>
    </>
  );
}
