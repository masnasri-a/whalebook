"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, BookMarked, User } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/search", label: "Search", icon: Search },
  { href: "/library", label: "Library", icon: BookMarked },
  { href: "/profile", label: "Me", icon: User },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white pb-[env(safe-area-inset-bottom)]">
      {/* Top shadow line */}
      <div className="absolute inset-x-0 -top-px h-px bg-[#E2EAF2]" />

      <div className="mx-auto flex max-w-md items-center justify-around px-2 pt-1.5 pb-1">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className="relative flex flex-col items-center gap-0.5 px-3 py-1"
            >
              {/* Active pill indicator */}
              {active && (
                <span className="absolute -top-1.5 h-[3px] w-7 rounded-full bg-[#1A3E6F]" />
              )}
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-xl transition-all",
                  active ? "bg-[#1A3E6F]/10" : ""
                )}
              >
                <Icon
                  className={cn(
                    "h-[22px] w-[22px] transition-colors",
                    active ? "text-[#1A3E6F]" : "text-[#8E8E93]"
                  )}
                  strokeWidth={active ? 2.5 : 1.8}
                />
              </div>
              <span
                className={cn(
                  "text-[10px] font-semibold leading-none",
                  active ? "text-[#1A3E6F]" : "text-[#8E8E93]"
                )}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
