import { useLocation } from "react-router-dom";
import PanelShell from "../../components/PanelShell";

import {
  LayoutDashboard,
  User,
  ClipboardList,
  Flame,
  ShoppingBag,
  Wallet,
  History,
} from "lucide-react";

const menuItems = [
  {
    title: "داشبورد",
    icon: LayoutDashboard,
    path: "/broker",
  },
  {
    title: "پروفایل",
    icon: User,
    path: "/broker/profile",
  },
  {
    title: "درخواست های عرضه",
    icon: ClipboardList,
    path: "/broker/requests",
  },
  {
    title: "درخواست‌های خرید",
    icon: ShoppingBag,
    path: "/broker/purchase-requests",
  },
  {
    title: "عرضه های فعال",
    icon: Flame,
    path: "/broker/active-offerings",
  },
  {
    title: "کیف پول",
    icon: Wallet,
    path: "/broker/wallet",
  },
  {
    title: "تاریخچه عرضه ها",
    icon: History,
    path: "/broker/history",
  },
];

export default function BrokerLayout() {
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === "/broker") {
      return location.pathname === "/broker";
    }

    return (
      location.pathname === path || location.pathname.startsWith(`${path}/`)
    );
  };

  return (
    <PanelShell
      menuItems={menuItems}
      isActive={isActive}
      roleTitle="کارگزار"
      roleSubtitle="پنل کارگزار"
      avatarLetter="ک"
      homePath="/broker"
    />
  );
}
