import { Outlet, useLocation, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  User,
  ClipboardList,
  Flame,
  Wallet,
  History,
  Bell,
  ChevronDown,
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
  const navigate = useNavigate();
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
    <main
      dir="rtl"
      className="min-h-screen bg-[#f6f6f3] text-[#171717]"
      style={{
        fontFamily: "Shabnam, Vazirmatn, system-ui, sans-serif",
      }}
    >
      {/* ================= HEADER ================= */}

      <header className="fixed left-0 right-0 top-0 z-30 h-[82px] border-b border-[#e8e8e3] bg-white">
        <div className="flex h-full items-center justify-between px-6 lg:px-10">
          {/* User */}

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-neutral-200">
                <User className="h-6 w-6 text-neutral-600" />
              </div>

              <div className="hidden sm:block">
                <p className="text-sm font-black">کارگزار</p>

                <div className="mt-0.5 flex items-center gap-1 text-xs text-neutral-500">
                  <span>پنل کارگزار</span>

                  <ChevronDown className="h-3 w-3" />
                </div>
              </div>
            </div>

            <div className="h-9 w-px bg-neutral-200" />

            {/* Notification */}

            <button
              type="button"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl transition hover:bg-neutral-100"
            >
              <Bell className="h-5 w-5 text-neutral-500" />

              <span className="absolute right-2 top-1 h-2.5 w-2.5 rounded-full bg-red-500" />
            </button>
          </div>

          {/* Mobile Brand */}

          <div className="flex items-center lg:hidden">
            <span className="text-lg font-black">تالار حراج</span>
          </div>
        </div>
      </header>

      {/* ================= SIDEBAR ================= */}

      <aside className="fixed bottom-0 right-0 top-0 z-40 hidden w-[285px] bg-[#171819] text-white lg:block">
        {/* Logo */}

        <div className="flex h-[82px] items-center justify-center border-b border-white/10">
          <span className="text-2xl font-black">تالار حراج</span>
        </div>

        {/* Menu */}

        <nav className="space-y-2 px-4 py-6">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <button
                type="button"
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`group flex w-full items-center gap-4 rounded-xl px-5 py-4 text-right transition ${
                  active
                    ? "bg-[#facc15] font-black text-[#171717]"
                    : "text-neutral-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon
                  className={`h-5 w-5 shrink-0 ${
                    active
                      ? "text-[#171717]"
                      : "text-neutral-400 group-hover:text-white"
                  }`}
                />

                <span className="text-sm">{item.title}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* ================= CONTENT ================= */}

      <div className="lg:mr-[285px]">
        <div className="pt-[82px]">
          <Outlet />
        </div>
      </div>
    </main>
  );
}
