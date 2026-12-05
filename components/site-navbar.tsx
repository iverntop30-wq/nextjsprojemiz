"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Heart,
  Home,
  LogOut,
  ShoppingCart,
  UtensilsCrossed,
  UserRound,
  Menu,
  X,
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
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 w-full border-b border-gray-200 bg-white/95 backdrop-blur">
      <nav
        aria-label="Ana navigasyon"
        className="mx-auto max-w-7xl px-4 py-3 sm:px-5"
      >
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className="text-xl font-extrabold tracking-tight text-red-600 sm:text-2xl"
          >
            yemekciiim
          </Link>

          <button
            type="button"
            aria-label={isMenuOpen ? "Menüyü kapat" : "Menüyü aç"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsMenuOpen((open) => !open)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-700 transition hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 lg:hidden"
          >
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <div className="hidden items-center justify-end gap-1 lg:flex">
            {navigationItems.map(({ label, href, icon: Icon }) => (
              <Link
                key={label}
                href={href}
                className="inline-flex items-center gap-2 rounded-md px-2 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-red-50 hover:text-red-700 xl:px-3"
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
        </div>

        {isMenuOpen && (
          <div
            id="mobile-navigation"
            className="mt-3 grid grid-cols-2 gap-2 border-t border-gray-100 pt-3 lg:hidden"
          >
            {navigationItems.map(({ label, href, icon: Icon }) => (
              <Link
                key={label}
                href={href}
                onClick={() => setIsMenuOpen(false)}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-gray-50 px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-red-50 hover:text-red-700"
              >
                <Icon aria-hidden="true" size={18} />
                <span>{label}</span>
              </Link>
            ))}
            <LogoutButton
              variant="ghost"
              size="sm"
              className="col-span-2 min-h-11 w-full justify-start bg-gray-50 px-3 text-gray-700 hover:bg-red-50 hover:text-red-700"
            >
              <LogOut aria-hidden="true" size={18} />
              Çıkış
            </LogoutButton>
          </div>
        )}
      </nav>
    </header>
  );
}
