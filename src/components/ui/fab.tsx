"use client";

import React from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface FloatingActionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: React.ElementType;
  label?: string;
}

export function FloatingActionButton({
  icon: Icon = Plus,
  label,
  className,
  ...props
}: FloatingActionButtonProps) {
  return (
    <button
      className={cn(
        "fixed bottom-20 right-5 md:bottom-8 md:right-8 z-40 flex items-center gap-2.5 px-4 py-3.5 rounded-full bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 text-white font-bold text-xs shadow-2xl shadow-indigo-600/40 border border-indigo-400/30 hover:scale-105 active:scale-95 transition-all select-none",
        className
      )}
      {...props}
    >
      <Icon className="w-5 h-5" />
      {label && <span className="font-display font-extrabold tracking-wide">{label}</span>}
    </button>
  );
}
