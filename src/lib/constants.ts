import type { LucideIcon } from "lucide-react";
import { Mountain, Map, Info, Badge, User, Shield } from 'lucide-react';

export const AUTH_TOKEN_COOKIE = "firebase-auth-token";

type NavItem = {
  id: string;
  name: string;
  name_az: string;
  name_ru?: string;
  icon: LucideIcon;
  href: string;
};

export const NAV_ITEMS: NavItem[] = [
  { id: 'routes', name: 'Routes', name_az: 'Marşrutlar', href: '/routes', icon: Map },
  { id: 'community', name: 'Community', name_az: 'İcma', href: '/community', icon: User },
  { id: 'safety', name: 'Safety', name_az: 'Təhlükəsizlik', href: '/safety', icon: Shield },
  { id: 'achievements', name: 'Achievements', name_az: 'Nailiyyətlər', href: '/achievements', icon: Badge },
];
