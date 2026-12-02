import {
  BarChart3,
  Crown,
  MessageSquareWarning,
  Package,
  PackageCheck,
  Scale,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { AuthUserSummary } from "@/types/domain";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  active: boolean;
  badge?: string;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export function buildNavGroups(
  pathname: string,
  storeQuery: string,
  user: AuthUserSummary
): NavGroup[] {
  return [
    {
      title: "Analítica & Pedidos",
      items: [
        {
          label: "Rendimiento",
          href: `/${storeQuery}`,
          icon: BarChart3,
          active: pathname === "/",
        },
        {
          label: "Operaciones",
          href: `/operations${storeQuery}`,
          icon: Zap,
          active: pathname === "/operations",
        },
        {
          label: "Pedidos Marketplaces",
          href: `/marketplace-orders${storeQuery}`,
          icon: PackageCheck,
          active: pathname === "/marketplace-orders",
        },
        {
          label: "Incidencias & Mensajes",
          href: `/incidents${storeQuery}`,
          icon: MessageSquareWarning,
          active: pathname === "/incidents",
        },
      ],
    },
    {
      title: "Catálogo & Canales",
      items: [
        {
          label: "Catálogo Maestro",
          href: `/catalog${storeQuery}`,
          icon: Package,
          active: pathname === "/catalog",
        },
        {
          label: "Marketplaces",
          href: `/marketplaces${storeQuery}`,
          icon: ShoppingBag,
          active: pathname === "/marketplaces",
        },
        {
          label: "Conciliación Stock",
          href: `/reconciliation${storeQuery}`,
          icon: Scale,
          active: pathname === "/reconciliation",
        },
      ],
    },
    {
      title: "Configuración",
      items: [
        {
          label: "Ajustes de Tienda",
          href: `/stores${storeQuery}`,
          icon: Settings2,
          active: pathname === "/stores",
        },
        {
          label: "Seguridad 2FA",
          href: `/security${storeQuery}`,
          icon: ShieldCheck,
          active: pathname.startsWith("/security"),
        },
        ...(user.isSuperAdmin
          ? [
              {
                label: "Super Admin",
                href: `/admin${storeQuery}`,
                icon: Crown,
                active: pathname.startsWith("/admin"),
              },
            ]
          : []),
      ],
    },
  ];
}
