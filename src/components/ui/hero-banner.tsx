"use client";

import React from "react";
import { motion } from "framer-motion";
import { Sparkles, Flame, CheckCircle2 } from "lucide-react";
import { Badge } from "./badge";
import { Progress } from "./progress";
import { cn } from "@/lib/utils";

interface HeroBannerProps {
  greeting: string;
  subtitle: string;
  streakDays: number;
  progressPercent: number;
  actionButton?: React.ReactNode;
  className?: string;
}

export function HeroBanner({
  greeting,
  subtitle,
  streakDays,
  progressPercent,
  actionButton,
  className,
}: HeroBannerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 text-white p-6 sm:p-8 shadow-xl",
        className
      )}
    >
      {/* Background ambient glow */}
      <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-indigo-600/20 blur-3xl pointer-events-none" />
      <div className="absolute -left-16 -bottom-16 w-64 h-64 rounded-full bg-violet-600/20 blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="flex items-center gap-2">
            <Badge variant="violet" className="text-[11px] gap-1 bg-indigo-500/20 text-indigo-300 border-indigo-500/30">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>AI Study Planner</span>
            </Badge>
            <Badge variant="amber" className="text-[11px] gap-1 bg-amber-500/20 text-amber-300 border-amber-500/30">
              <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span>{streakDays} Day Streak 🔥</span>
            </Badge>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight text-white">
            {greeting}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
            {subtitle}
          </p>

          {/* Progress bar in Hero Banner */}
          <div className="pt-2 space-y-1.5 max-w-md">
            <div className="flex justify-between text-xs text-slate-300 font-semibold">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Today&apos;s Target Progress</span>
              </span>
              <span className="text-emerald-400 font-bold">{progressPercent}%</span>
            </div>
            <Progress value={progressPercent} indicatorClassName="bg-gradient-to-r from-emerald-400 to-indigo-400" />
          </div>
        </div>

        {actionButton && <div className="shrink-0">{actionButton}</div>}
      </div>
    </motion.div>
  );
}
