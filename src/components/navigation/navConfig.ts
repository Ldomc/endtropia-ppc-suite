import {
  BarChart3,
  Crown,
  MessageSquareWarning,
  Package,
  Scale,
  Settings2,
  ShieldAlert,
  ShoppingBag,
  ShoppingCart,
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
  periodQuery: string,
  storeOnlyQuery: string,
  user: AuthUserSummary
): NavGroup[] {
  return [
    {
      title: "Analítica & Pedidos",
      items: [
        {
          label: "Rendimiento",
          href: `/${periodQuery}`,
          icon: BarChart3,
          active: pathname === "/",
        },
        {
          label: "Pedidos",
          href: `/orders${periodQuery}`,
          icon: ShoppingCart,
          active:
            pathname === "/orders" ||
            pathname === "/operations" ||
            pathname === "/marketplace-orders",
        },
        {
          label: "Incidencias & Mensajes",
          href: `/incidents${storeOnlyQuery}`,
          icon: MessageSquareWarning,
          active: pathname === "/incidents",
        },
        {
          label: "Antifraude",
          href: `/fraud${periodQuery}`,
          icon: ShieldAlert,
          active: pathname === "/fraud",
        },
      ],
    },
    {
      title: "Catálogo & Canales",
      items: [
        {
          label: "Catálogo Maestro",
          href: `/catalog${storeOnlyQuery}`,
          icon: Package,
          active: pathname === "/catalog",
        },
        {
          label: "Marketplaces",
          href: `/marketplaces${storeOnlyQuery}`,
          icon: ShoppingBag,
          active: pathname === "/marketplaces",
        },
        {
          label: "Conciliación Stock",
          href: `/reconciliation${storeOnlyQuery}`,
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
          href: `/stores${storeOnlyQuery}`,
          icon: Settings2,
          active: pathname === "/stores",
        },
        ...(user.isSuperAdmin
          ? [
              {
                label: "Super Admin",
                href: `/admin${storeOnlyQuery}`,
                icon: Crown,
                active: pathname.startsWith("/admin"),
              },
            ]
          : []),
      ],
    },
  ];
}
