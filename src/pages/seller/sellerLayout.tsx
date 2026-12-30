import { useLocation, useNavigate } from "react-router-dom";
import PanelShell from "../../components/PanelShell";

import {
  LayoutDashboard,
  User,
  Package,
  ClipboardList,
  Edit3,
  Plus,
  ShoppingBag,
  Wallet,
} from "lucide-react";

const menuItems = [
  {
    title: "داشبورد",
    icon: LayoutDashboard,
    path: "/seller/dashboard",
  },
  {
    title: "پروفایل",
    icon: User,
    path: "/seller/profile",
  },
  {
    title: "عرضه‌های فعال",
    icon: Package,
    path: "/seller/offerings/active",
  },
  {
    title: "تاریخچه عرضه‌ها",
    icon: ClipboardList,
    path: "/seller/offerings/history",
  },
  {
    title: "عرضه‌های نیازمند اصلاح",
    icon: Edit3,
    path: "/seller/offerings/modification",
  },
  {
    title: "ثبت عرضه جدید",
    icon: Plus,
    path: "/seller/offerings/create",
  },
  {
    title: "خریدهای من",
    icon: ShoppingBag,
    path: "/seller/purchases",
  },
  {
    title: "کیف پول",
    icon: Wallet,
    path: "/seller/wallet",
  },
];

export default function SellerLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === "/seller/dashboard") {
      return location.pathname === "/seller/dashboard";
    }

    return (
      location.pathname === path || location.pathname.startsWith(`${path}/`)
    );
  };

  const logout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("userId");
    localStorage.removeItem("userRole");

    navigate("/login", { replace: true });
  };

  return (
    <PanelShell
      menuItems={menuItems}
      isActive={isActive}
      roleTitle="مشتری"
      roleSubtitle="پنل مشتری"
      avatarLetter="م"
      homePath="/seller/dashboard"
      onLogout={logout}
    />
  );
}
