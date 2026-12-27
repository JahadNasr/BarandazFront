import { Link, Outlet } from "react-router-dom";
import { Gavel, LogOut, Store, type LucideIcon } from "lucide-react";

/*
 * پوسته مشترک پنل‌ها (فروشنده / کارگزار) با ظاهر «تالار حراج»:
 * هدر چسبان + منوی آیکونی + زیرنوار + فوتر.
 * منطق (مسیرها، فعال‌بودن منو، خروج) از همان لایه‌های قبلی ورودی می‌گیرد.
 */

export interface PanelMenuItem {
  title: string;
  icon: LucideIcon;
  path: string;
}

interface PanelShellProps {
  menuItems: PanelMenuItem[];
  isActive: (path: string) => boolean;
  roleTitle: string;
  roleSubtitle: string;
  avatarLetter: string;
  homePath: string;
  onLogout?: () => void;
}

export default function PanelShell({
  menuItems,
  isActive,
  roleTitle,
  roleSubtitle,
  avatarLetter,
  homePath,
  onLogout,
}: PanelShellProps) {
  const current = menuItems.find((item) => isActive(item.path));

  return (
    <div
      dir="rtl"
      className="min-h-screen"
      style={{ fontFamily: "var(--font-fa)" }}
    >
      <header className="site-header">
        <div className="hd-in">
          <Link className="brand" to={homePath}>
            <span className="brand-mark">
              <Gavel />
            </span>

            <span className="brand-txt">
              <b>تالار حراج</b>
              <small>بازار معاملات محصولات کشاورزی</small>
            </span>
          </Link>

          <nav
            className="hnav"
            style={{ overflowX: "auto", minWidth: 0, scrollbarWidth: "none" }}
          >
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);

              return (
                <Link key={item.path} to={item.path} title={item.title}>
                  <span className={"hnav-item" + (active ? " active" : "")}>
                    <Icon />
                    <span>{item.title}</span>
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="user-chip" style={{ flex: "none" }}>
            <span className="avatar">{avatarLetter}</span>

            <span className="hidden sm:block">
              {roleTitle}
              <br />
              <small style={{ color: "var(--ink3)", fontSize: 10 }}>
                {roleSubtitle}
              </small>
            </span>
          </div>
        </div>

        <div className="subnav">
          <div className="subnav-in">
            <span className="ticker">
              {roleSubtitle}
              {current ? (
                <>
                  <span className="dot-sep"></span>
                  <b>{current.title}</b>
                </>
              ) : null}
            </span>

            <span className="grow"></span>

            <Link to="/market">
              <Store className="ic-sm" />
              تابلوی بازار
            </Link>

            {onLogout ? (
              <>
                <span className="dot-sep"></span>

                <button
                  type="button"
                  onClick={onLogout}
                  className="flex items-center gap-1"
                  style={{ fontSize: 12, color: "var(--ink2)" }}
                >
                  <LogOut className="ic-sm" />
                  خروج از حساب
                </button>
              </>
            ) : null}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full" style={{ maxWidth: 1320 }}>
        <Outlet />
      </main>

      <footer className="footer">
        <div className="footer-in">
          <span>
            <b>تالار حراج</b> — بازار معاملات محصولات کشاورزی
          </span>
        </div>
      </footer>
    </div>
  );
}
