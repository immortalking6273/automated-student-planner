import React from "react";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { BottomNav } from "./bottom-nav";
import { OfflineBanner } from "./offline-banner";

export function ShellLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden font-sans antialiased transition-colors">
      <OfflineBanner />
      <div className="flex flex-1 overflow-hidden">
        {/* Desktop & Tablet Sidebar */}
        <div className="hidden md:block shrink-0">
          <Sidebar />
        </div>

        <div className="flex flex-col flex-1 h-full overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-24 md:pb-6 bg-slate-100/50 dark:bg-slate-950/50">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <BottomNav />
    </div>
  );
}
