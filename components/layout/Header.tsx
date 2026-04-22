"use client";

import { useRouter } from "next/navigation";
import { Bell, UserCircle, LogOut } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function Header() {
  const { user, logout } = useAuth();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.replace("/login");
  }

  return (
    <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 flex-shrink-0">
      <div />

      <div className="flex items-center gap-2">
        <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors">
          <Bell size={18} />
        </button>

        <div className="flex items-center gap-2 px-2 py-1.5 rounded-xl">
          <UserCircle size={26} className="text-slate-400" />
          <span className="text-sm font-medium text-slate-700 max-w-[140px] truncate">
            {user?.email ?? "Admin"}
          </span>
        </div>

        <button
          onClick={handleLogout}
          className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
          title="Sign out"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
