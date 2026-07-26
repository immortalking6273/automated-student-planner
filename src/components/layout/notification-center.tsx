"use client";

import React, { useState } from "react";
import { Bell, CheckCircle2, Clock, Sparkles, X, FileText } from "lucide-react";
import { clsx } from "clsx";

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: "ai" | "assignment" | "system";
}

export function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: "n1",
      title: "RAG Document Parsing Complete",
      message: "OS_Lecture4.pdf has been processed and indexed into pgvector.",
      timestamp: "10m ago",
      read: false,
      type: "ai",
    },
    {
      id: "n2",
      title: "Upcoming Assignment Deadline",
      message: "Virtual Memory Problem Set 4 is due tomorrow at 11:59 PM.",
      timestamp: "1h ago",
      read: false,
      type: "assignment",
    },
    {
      id: "n3",
      title: "System Update Applied",
      message: "Google Gemini 1.5 Pro inference engine initialized.",
      timestamp: "2h ago",
      read: true,
      type: "system",
    },
  ]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  const removeNotification = (id: string) => {
    setNotifications(notifications.filter((n) => n.id !== id));
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-900 transition-all relative focus:outline-none focus:ring-2 focus:ring-indigo-500"
        aria-label="Notification Center"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-indigo-500 ring-4 ring-slate-950 animate-pulse" />
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 md:w-96 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-950/60">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-bold text-slate-100">Notification Center</span>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-indigo-500/20 text-indigo-300 rounded-full border border-indigo-500/30">
                  {unreadCount} new
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-[11px] text-indigo-400 hover:underline font-medium"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto p-2 space-y-1">
            {notifications.length > 0 ? (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={clsx(
                    "p-3 rounded-xl border transition-all flex items-start justify-between gap-3 group relative",
                    n.read
                      ? "bg-slate-950/40 border-slate-800/40 opacity-75"
                      : "bg-indigo-600/10 border-indigo-500/30"
                  )}
                >
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5 shrink-0">
                      {n.type === "ai" && <Sparkles className="w-4 h-4 text-indigo-400" />}
                      {n.type === "assignment" && <Clock className="w-4 h-4 text-amber-400" />}
                      {n.type === "system" && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                    </div>
                    <div className="space-y-0.5">
                      <h5 className="text-xs font-bold text-slate-200">{n.title}</h5>
                      <p className="text-[11px] text-slate-400 leading-relaxed">{n.message}</p>
                      <span className="text-[10px] text-slate-500 font-mono block pt-1">{n.timestamp}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => removeNotification(n.id)}
                    className="p-1 rounded text-slate-500 hover:text-slate-200 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-xs text-slate-500">No active notifications</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
