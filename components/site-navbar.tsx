import Link from "next/link";
import {
  Heart,
  Home,
  LogOut,
  ShoppingCart,
  UtensilsCrossed,
  UserRound,
} from "lucide-react";
import { LogoutButton } from "@/components/logout-button";

const navigationItems = [
  { label: "Ana Sayfa", href: "/", icon: Home },
  { label: "Ürünler", href: "/#urunler", icon: UtensilsCrossed },
  { label: "Hesabım", href: "/protected", icon: UserRound },
  { label: "Favoriler", href: "/favoriler", icon: Heart },
  { label: "Sepetim", href: "/sepetim", icon: ShoppingCart },
];

export function SiteNavbar() {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-gray-200 bg-white/95 backdrop-blur">
      <nav
        aria-label="Ana navigasyon"
        className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-3"
      >
        <Link
          href="/"
          className="text-2xl font-extrabold tracking-tight text-red-600"
        >
          yemekciiim
        </Link>

        <div className="flex flex-wrap items-center justify-end gap-1 sm:gap-2">
          {navigationItems.map(({ label, href, icon: Icon }) => (
            <Link
              key={label}
              href={href}
              className="inline-flex items-center gap-2 rounded-md px-2 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-red-50 hover:text-red-700 sm:px-3"
            >
              <Icon aria-hidden="true" size={18} />
              <span>{label}</span>
            </Link>
          ))}
          <LogoutButton
            variant="ghost"
            size="sm"
            className="text-gray-700 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut aria-hidden="true" size={18} />
            Çıkış
          </LogoutButton>
        </div>
      </nav>
    </header>
  );
}
