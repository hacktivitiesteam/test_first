'use client';
import { z } from 'zod';

export type MountainRoute = {
  id: string;
  slug: string;
  name: string;
  name_en?: string;
  name_ru?: string;
  
  description: string;
  description_en?: string;
  description_ru?: string;

  imageUrl: string;
  
  // Key metrics
  distance: number; // in kilometers
  elevationGain: number; // in meters
  duration: string; // e.g., "5-7 hours"
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';

  // Location and map
  region: string; // e.g., "Quba", "İsmayıllı"
  mapUrl: string; // Google Maps or other interactive map link
  gpxFileUrl?: string; // Optional link to a GPX file for GPS devices

  // Safety & Logistics
  bestSeason: string[]; // e.g., ["May", "June", "September"]
  waterSources: string; // Description of water availability
  transportLinks: string;
  nearestGuesthouse: string;
  
  // Community & Engagement
  rating?: number; // Average rating from 1 to 5
  hazards?: { description: string; reportedBy: string; date: any }[]; // Community-reported hazards
};


export const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  surname: z.string(),
  email: z.string().email(),
  emergencyContactEmail: z.string().email().optional().or(z.literal('')),
  login: z.string(),
  password: z.string(),
  gender: z.enum(['male', 'female', 'other']).optional(),
  age: z.number().optional(),
  family: z.enum(['0', '1', '2+']).optional(),
  region: z.string().optional(),
  trips_per_year: z.number().optional(),
  avg_budget_per_year: z.number().optional(),
  favorite_destination: z.string().optional(),
  vacation_type: z.string().optional(),
  travel_interest: z.number().min(1).max(10).optional(),
  profileComplete: z.boolean().optional(),
});

export type User = z.infer<typeof UserSchema>;

export type HikeSession = {
  id: string;
  userId: string;
  routeSlug: string;
  startTime: any;
  estimatedEndTime: any;
  location: {
    latitude: number;
    longitude: number;
  };
}

export type RouteReview = {
    id: string;
    routeSlug: string;
    userId: string;
    userName: string;
    rating: number;
    comment: string;
    createdAt: any;
}

export type Feedback = {
  id: string;
  name: string;
  surname: string;
  email: string;
  message: string;
  createdAt: string;
}


export const TtsInputSchema = z.object({
  text: z.string().describe('The text to be converted to speech.'),
  languageCode: z.string().describe('The language of the text (e.g., "az-AZ", "en-US").'),
});

export type TtsInput = z.infer<typeof TtsInputSchema>;

export const TtsOutputSchema = z.object({
  audioContent: z.string().describe('The base64 encoded audio content.'),
});

export type TtsOutput = z.infer<typeof TtsOutputSchema>;
