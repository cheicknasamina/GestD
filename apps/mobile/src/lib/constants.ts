import { Home, Calendar, Map, MessageSquare, User } from 'lucide-react';

export interface MobileNavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

/**
 * Éléments de navigation centralisés utilisés par NavigationLayout (sidebar + bottom nav).
 * Pour ajouter une route, modifiez uniquement ce tableau.
 */
export const MOBILE_NAV_ITEMS: MobileNavItem[] = [
  { href: '/',         label: 'Accueil',  icon: Home          },
  { href: '/visits',   label: 'Visites',  icon: Calendar      },
  { href: '/map',      label: 'Carte',    icon: Map           },
  { href: '/messages', label: 'Messages', icon: MessageSquare },
  { href: '/profile',  label: 'Profil',   icon: User          },
];

/** Routes sur lesquelles la barre de navigation mobile est masquée */
export const HIDDEN_NAV_ROUTES: string[] = [
  '/visits/visitDetails',
  '/login',
];
