import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  FlaskConical,
  Stethoscope,
  Store,
  Package,
  Calendar,
  ClipboardCheck,
  BarChart3,
  MessageSquare,
  ShoppingCart,
} from 'lucide-react';

export interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { href: '/',               label: 'Tableau de bord', icon: LayoutDashboard },
  { href: '/delegues',       label: 'Délégués',         icon: Users          },
  { href: '/superviseurs',   label: 'Superviseurs',     icon: ShieldCheck    },
  { href: '/laboratoires',   label: 'Établissements',   icon: FlaskConical   },
  { href: '/medecins',       label: 'Médecins',         icon: Stethoscope    },
  { href: '/produits',       label: 'Produits',         icon: Package        },
  { href: '/visites',        label: 'Visites',          icon: Calendar       },
  { href: '/commandes',      label: 'Commandes',        icon: ShoppingCart   },
  { href: '/messages',       label: 'Messagerie',       icon: MessageSquare  },
  { href: '/audits',         label: 'Audits',           icon: ClipboardCheck },
  { href: '/statistiques',   label: 'Statistiques',     icon: BarChart3      },
];
