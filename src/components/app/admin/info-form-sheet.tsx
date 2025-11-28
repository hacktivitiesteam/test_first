'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter, SheetClose } from '@/components/ui/sheet';
import { MountainRoute } from '@/lib/definitions';
import { createOrUpdateMountainRoute } from '@/lib/firebase-actions';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { useEffect } from 'react';
import { useFirestore } from '@/firebase';

const difficultyLevels = ['easy', 'medium', 'hard', 'expert'] as const;

const formSchema = z.object({
  name: z.string().min(3, 'Ad ən azı 3 hərf olmalıdır.'),
  name_en: z.string().optional(),
  name_ru: z.string().optional(),

  description: z.string().min(10, 'Təsvir ən azı 10 hərf olmalıdır.'),
  description_en: z.string().optional(),
  description_ru: z.string().optional(),

  imageUrl: z.string().url('Düzgün şəkil URL-i daxil edin.'),
  region: z.string().min(2, 'Region adı məcburidir.'),

  distance: z.coerce.number().positive('Məsafə müsbət rəqəm olmalıdır.'),
  elevationGain: z.coerce.number().positive('Hündürlük müsbət rəqəm olmalıdır.'),
  duration: z.string().min(3, 'Müddət məcburidir.'),
  difficulty: z.enum(difficultyLevels),

  mapUrl: z.string().url('Düzgün xəritə URL-i daxil edin.'),
  gpxFileUrl: z.string().url('Düzgün GPX fayl URL-i daxil edin.').optional().or(z.literal('')),
  
  bestSeason: z.string().min(3, 'Mövsüm məlumatı məcburidir.'),
  waterSources: z.string().optional(),
  transportLinks: z.string().optional(),
  nearestGuesthouse: z.string().optional(),
});


interface InfoFormSheetProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onFormSubmit: () => void;
  item?: MountainRoute | null;
}

export default function InfoFormSheet({ isOpen, onOpenChange, onFormSubmit, item }: InfoFormSheetProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });
  const firestore = useFirestore();

  useEffect(() => {
    if (isOpen) {
      if (item) {
        form.reset({
          ...item,
          bestSeason: item.bestSeason.join(', '),
        });
      } else {
        form.reset({
          name: '',
          name_en: '',
          name_ru: '',
          description: '',
          description_en: '',
          description_ru: '',
          imageUrl: '',
          region: '',
          distance: 0,
          elevationGain: 0,
          duration: '',
          difficulty: 'medium',
          mapUrl: '',
          gpxFileUrl: '',
          bestSeason: '',
          waterSources: '',
          transportLinks: '',
          nearestGuesthouse: '',
        });
      }
    }
  }, [item, form, isOpen]);


  const { toast } = useToast();
  const { isSubmitting } = form.formState;

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!firestore) return;
    
    const routeData = {
        ...values,
        bestSeason: values.bestSeason.split(',').map(s => s.trim()),
    };
    
    createOrUpdateMountainRoute(firestore, routeData, item?.id)
      .then(() => {
        toast({
          title: 'Uğurlu Əməliyyat',
          description: `Marşrut uğurla ${item ? 'yeniləndi' : 'yaradıldı'}.`,
        });
        onFormSubmit();
        onOpenChange(false);
      })
      .catch((error) => {
        console.error(error);
        toast({
          variant: 'destructive',
          title: 'Xəta',
          description: 'Əməliyyat zamanı xəta baş verdi.',
        });
      });
  }


  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{item ? 'Marşrutu Redaktə Et' : 'Yeni Marşrut Yarat'}</SheetTitle>
        </SheetHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-4">
            <div className="p-4 border rounded-lg space-y-4">
                <h3 className="font-semibold text-lg">Əsas Məlumatlar</h3>
                <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem><FormLabel>Marşrut Adı (AZ)</FormLabel><FormControl><Input placeholder="Qobustan Macərası" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="name_en" render={({ field }) => (
                    <FormItem><FormLabel>Marşrut Adı (EN)</FormLabel><FormControl><Input placeholder="Gobustan Adventure" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="name_ru" render={({ field }) => (
                    <FormItem><FormLabel>Marşrut Adı (RU)</FormLabel><FormControl><Input placeholder="Приключение в Гобустане" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="description" render={({ field }) => (
                    <FormItem><FormLabel>Təsvir (AZ)</FormLabel><FormControl><Textarea placeholder="Marşrut haqqında ətraflı məlumat..." {...field} rows={5} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="description_en" render={({ field }) => (
                    <FormItem><FormLabel>Təsvir (EN)</FormLabel><FormControl><Textarea placeholder="Detailed description of the route..." {...field} rows={5} /></FormControl><FormMessage /></FormItem>
                )} />
                 <FormField control={form.control} name="description_ru" render={({ field }) => (
                    <FormItem><FormLabel>Təsvir (RU)</FormLabel><FormControl><Textarea placeholder="Детальное описание маршрута..." {...field} rows={5} /></FormControl><FormMessage /></FormItem>
                )} />
                 <FormField control={form.control} name="imageUrl" render={({ field }) => (
                    <FormItem><FormLabel>Marşrut Şəkli (URL)</FormLabel><FormControl><Input placeholder="https://example.com/image.jpg" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                 <FormField control={form.control} name="region" render={({ field }) => (
                    <FormItem><FormLabel>Region</FormLabel><FormControl><Input placeholder="Quba" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
            </div>

            <div className="p-4 border rounded-lg space-y-4">
                 <h3 className="font-semibold text-lg">Texniki Göstəricilər</h3>
                 <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="distance" render={({ field }) => (
                        <FormItem><FormLabel>Məsafə (km)</FormLabel><FormControl><Input type="number" step="0.1" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="elevationGain" render={({ field }) => (
                        <FormItem><FormLabel>Hündürlük (m)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                 </div>
                 <FormField control={form.control} name="duration" render={({ field }) => (
                    <FormItem><FormLabel>Müddət</FormLabel><FormControl><Input placeholder="5-7 saat" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="difficulty" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Çətinlik Səviyyəsi</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Səviyyə seçin" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                {difficultyLevels.map(level => (
                                    <SelectItem key={level} value={level} className="capitalize">{level}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                )} />
            </div>
            
            <div className="p-4 border rounded-lg space-y-4">
                <h3 className="font-semibold text-lg">Naviqasiya və Logistika</h3>
                <FormField control={form.control} name="mapUrl" render={({ field }) => (
                    <FormItem><FormLabel>Xəritə URL</FormLabel><FormControl><Input placeholder="https://maps.app.goo.gl/..." {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="gpxFileUrl" render={({ field }) => (
                    <FormItem><FormLabel>GPX Fayl URL (Optional)</FormLabel><FormControl><Input placeholder="https://example.com/route.gpx" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                 <FormField control={form.control} name="bestSeason" render={({ field }) => (
                    <FormItem><FormLabel>Ən Yaxşı Mövsüm</FormLabel><FormControl><Input placeholder="May, İyun, Sentyabr" {...field} /></FormControl><FormDescription>Ayları vergüllə ayırın.</FormDescription><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="waterSources" render={({ field }) => (
                    <FormItem><FormLabel>Su Mənbələri</FormLabel><FormControl><Textarea placeholder="Marşrut üzrə su mənbələri haqqında məlumat..." {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="transportLinks" render={({ field }) => (
                    <FormItem><FormLabel>Nəqliyyat Əlaqələri</FormLabel><FormControl><Textarea placeholder="Əraziyə ictimai nəqliyyat və ya taksi məlumatları..." {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="nearestGuesthouse" render={({ field }) => (
                    <FormItem><FormLabel>Ən Yaxın Qonaq Evi</FormLabel><FormControl><Input placeholder="Qonaq evinin adı və ya əlaqə məlumatı" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
            </div>

            <SheetFooter className="pt-4">
              <SheetClose asChild>
                <Button type="button" variant="outline">Ləğv et</Button>
              </SheetClose>
              <Button type="submit" disabled={isSubmitting}>
                 {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {item ? 'Yenilə' : 'Yarat'}
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
