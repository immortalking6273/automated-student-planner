"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  Calendar,
  Sparkles,
  Plus,
  X,
  ListTodo,
} from "lucide-react";

const MOBILE_NAV_ITEMS = [
  { name: "Home", href: "/dashboard", icon: LayoutDashboard },
  { name: "Notes", href: "/notebooks", icon: BookOpen },
  { name: "Planner", href: "/planner", icon: Calendar },
  { name: "Docs", href: "/documents", icon: FileText },
  { name: "AI Studio", href: "/ai-studio", icon: Sparkles },
];

export function BottomNav() {
  const pathname = usePathname();
  const [isFabMenuOpen, setIsFabMenuOpen] = useState(false);

  return (
    <>
      {/* Mobile Floating Quick Action Sheet Overlay */}
      {isFabMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-950/70 dark:bg-slate-950/80 backdrop-blur-md z-40 md:hidden animate-in fade-in duration-200"
          onClick={() => setIsFabMenuOpen(false)}
        >
          <div className="absolute bottom-24 right-4 left-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 shadow-2xl space-y-3 animate-in slide-in-from-bottom-5 duration-200">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider font-display">Quick Actions</span>
              <button
                onClick={() => setIsFabMenuOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/notebooks"
                onClick={() => setIsFabMenuOpen(false)}
                className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 flex flex-col items-center gap-2 text-indigo-700 dark:text-indigo-300 text-xs font-semibold"
              >
                <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <span>New Note</span>
              </Link>

              <Link
                href="/planner"
                onClick={() => setIsFabMenuOpen(false)}
                className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 flex flex-col items-center gap-2 text-emerald-700 dark:text-emerald-300 text-xs font-semibold"
              >
                <ListTodo className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span>New Task</span>
              </Link>

              <Link
                href="/documents"
                onClick={() => setIsFabMenuOpen(false)}
                className="p-3 rounded-2xl bg-violet-50 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/20 hover:bg-violet-100 dark:hover:bg-violet-500/20 flex flex-col items-center gap-2 text-violet-700 dark:text-violet-300 text-xs font-semibold"
              >
                <FileText className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                <span>Upload Document</span>
              </Link>

              <Link
                href="/ai-studio"
                onClick={() => setIsFabMenuOpen(false)}
                className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 hover:bg-amber-100 dark:hover:bg-amber-500/20 flex flex-col items-center gap-2 text-amber-700 dark:text-amber-300 text-xs font-semibold"
              >
                <Sparkles className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <span>RAG AI Chat</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Floating Action Button (FAB) */}
      <button
        onClick={() => setIsFabMenuOpen(!isFabMenuOpen)}
        aria-label="Quick Actions Menu"
        className="fixed bottom-20 right-4 z-40 md:hidden w-13 h-13 rounded-full bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 text-white flex items-center justify-center shadow-xl shadow-indigo-600/30 border border-indigo-400/30 active:scale-95 transition-all"
      >
        <Plus className={clsx("w-6 h-6 transition-transform duration-200", isFabMenuOpen && "rotate-45")} />
      </button>

      {/* Material Design 3 Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 md:hidden bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl border-t border-slate-200 dark:border-slate-800/80 px-2 py-1.5 flex items-center justify-around mobile-bottom-nav select-none transition-colors">
        {MOBILE_NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={clsx(
                "flex flex-col items-center gap-1 py-1 px-3 rounded-2xl transition-all relative",
                isActive
                  ? "text-indigo-600 dark:text-indigo-400 font-bold"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              )}
            >
              <div
                className={clsx(
                  "p-1.5 rounded-xl transition-all",
                  isActive && "bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 shadow-sm"
                )}
              >
                <Icon className={clsx("w-5 h-5", isActive ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400")} />
              </div>
              <span className="text-[10px] tracking-tight">{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
