"use client";

import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import {
  User,
  BookOpen,
  FileText,
  Flame,
  Settings,
  Bell,
  Info,
  LogOut,
  ChevronRight,
  Shield,
  Upload,
} from "lucide-react";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar_url?: string | null;
  reading_streak?: number | null;
  total_pages_read?: number | null;
  role?: string;
}

export default function ProfilePage() {
  const { data: session } = useSession();
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    fetch("/api/user")
      .then((r) => r.json())
      .then((d) => setUser(d.user))
      .catch(() => {});
  }, []);

  const avatar = user?.avatar_url;
  const streak = user?.reading_streak ?? 0;
  const pagesRead = user?.total_pages_read ?? 0;
  const isSuperAdmin = session?.user?.role === "super_admin";

  return (
    <div className="min-h-screen bg-[#EFF5FB] pb-28">
      {/* Blue gradient header */}
      <div
        className="relative px-5 pb-24 pt-14"
        style={{
          background: "linear-gradient(160deg, #4A9DB5 0%, #2A5C8F 40%, #1A3E6F 100%)",
        }}
      >
        {/* Bubbles */}
        <div className="absolute left-[12%] top-[18%] h-3 w-3 rounded-full bg-white/10" />
        <div className="absolute right-[18%] top-[25%] h-2 w-2 rounded-full bg-white/15" />
        <div className="absolute left-[55%] top-[12%] h-2 w-2 rounded-full bg-white/10" />

        {/* Avatar + info */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/20 ring-4 ring-white/30">
            {avatar ? (
              <img
                src={avatar}
                alt={user?.name ?? ""}
                className="h-full w-full rounded-full object-cover"
              />
            ) : (
              <User className="h-9 w-9 text-white" />
            )}
          </div>
          <div className="text-center">
            <h1 className="text-xl font-extrabold text-white">
              {user?.name ?? "Loading..."}
            </h1>
            <p className="mt-0.5 text-sm text-white/70">{user?.email}</p>
            {isSuperAdmin && (
              <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#F5A623]/25 px-3 py-1 text-[11px] font-bold text-[#F5A623]">
                <Shield className="h-3 w-3" /> Super Admin
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Content area - overlaps header */}
      <div className="relative z-10 -mt-14 px-5">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            {
              icon: BookOpen,
              label: "Books Read",
              value: "0",
              gradient: "linear-gradient(135deg, #4A8DBF, #1A3E6F)",
            },
            {
              icon: FileText,
              label: "Pages Read",
              value: String(pagesRead),
              gradient: "linear-gradient(135deg, #F5A623, #E8734A)",
            },
            {
              icon: Flame,
              label: "Day Streak",
              value: String(streak),
              gradient: "linear-gradient(135deg, #E8734A, #C94830)",
            },
          ].map(({ icon: Icon, label, value, gradient }) => (
            <div
              key={label}
              className="flex flex-col items-center gap-2 rounded-2xl bg-white py-5 shadow-sm"
            >
              <div
                className="flex h-11 w-11 items-center justify-center rounded-xl"
                style={{ background: gradient }}
              >
                <Icon className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-extrabold text-[#1C1C2E]">
                {value}
              </span>
              <span className="text-[10px] font-semibold text-[#8E8E93]">
                {label}
              </span>
            </div>
          ))}
        </div>

        {/* Super Admin section */}
        {isSuperAdmin && (
          <div className="mt-6">
            <h2 className="mb-3 text-xs font-bold uppercase tracking-widest text-[#8E8E93]">
              Admin
            </h2>
            <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
              <Link
                href="/admin/upload"
                className="flex items-center gap-3.5 px-4 py-4"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1A3E6F]/10">
                  <Upload className="h-[18px] w-[18px] text-[#1A3E6F]" />
                </div>
                <span className="flex-1 text-sm font-semibold text-[#1C1C2E]">
                  Upload Book
                </span>
                <ChevronRight className="h-4 w-4 text-[#8E8E93]" />
              </Link>
            </div>
          </div>
        )}

        {/* Settings */}
        <div className="mt-6">
          <h2 className="mb-3 text-xs font-bold uppercase tracking-widest text-[#8E8E93]">
            Settings
          </h2>
          <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
            {[
              { icon: Settings, label: "Appearance", iconBg: "bg-[#F5A623]/10", iconColor: "text-[#F5A623]" },
              { icon: Bell, label: "Notifications", iconBg: "bg-[#4A8DBF]/10", iconColor: "text-[#4A8DBF]" },
              { icon: Info, label: "About", iconBg: "bg-[#1A3E6F]/10", iconColor: "text-[#1A3E6F]" },
            ].map(({ icon: Icon, label, iconBg, iconColor }, i) => (
              <button
                key={label}
                className={`flex w-full items-center gap-3.5 px-4 py-4 text-left transition-colors hover:bg-[#EFF5FB] ${
                  i > 0 ? "border-t border-[#E2EAF2]" : ""
                }`}
              >
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconBg}`}>
                  <Icon className={`h-[18px] w-[18px] ${iconColor}`} />
                </div>
                <span className="flex-1 text-sm font-semibold text-[#1C1C2E]">
                  {label}
                </span>
                <ChevronRight className="h-4 w-4 text-[#8E8E93]" />
              </button>
            ))}

            {/* Logout */}
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="flex w-full items-center gap-3.5 border-t border-[#E2EAF2] px-4 py-4 text-left transition-colors hover:bg-[#EFF5FB]"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8734A]/10">
                <LogOut className="h-[18px] w-[18px] text-[#E8734A]" />
              </div>
              <span className="flex-1 text-sm font-semibold text-[#E8734A]">
                Logout
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
