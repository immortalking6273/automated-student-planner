"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CardSkeleton } from "@/components/ui/skeleton";
import {
  BookOpen,
  FileText,
  Calendar,
  Sparkles,
  Flame,
  UploadCloud,
  ArrowRight,
  ListTodo,
  Brain,
  HelpCircle,
  Plus,
  Clock,
  ChevronRight,
  TrendingUp,
  CheckCircle2,
  Zap,
} from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    notesCount: 4,
    documentsCount: 6,
    tasksPending: 3,
    studyStreakDays: 7,
    totalHours: 24.5,
    todayProgress: 68,
  });

  const [recentNotes, setRecentNotes] = useState<any[]>([]);
  const [upcomingTasks, setUpcomingTasks] = useState<any[]>([]);
  const [showQuickActionModal, setShowQuickActionModal] = useState(false);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [notesRes, docsRes, tasksRes, analyticsRes] = await Promise.all([
          fetch("/api/v1/notes?workspaceId=123e4567-e89b-12d3-a456-426614174000").then((r) =>
            r.ok ? r.json() : null
          ),
          fetch("/api/v1/documents?workspaceId=123e4567-e89b-12d3-a456-426614174000").then((r) =>
            r.ok ? r.json() : null
          ),
          fetch("/api/v1/tasks?workspaceId=123e4567-e89b-12d3-a456-426614174000").then((r) =>
            r.ok ? r.json() : null
          ),
          fetch("/api/v1/analytics/dashboard").then((r) => (r.ok ? r.json() : null)),
        ]);

        if (notesRes?.notes) setRecentNotes(notesRes.notes);
        if (tasksRes?.tasks) setUpcomingTasks(tasksRes.tasks.filter((t: any) => t.status !== "COMPLETED"));
        if (analyticsRes?.analytics) {
          setStats((prev) => ({
            ...prev,
            studyStreakDays: analyticsRes.analytics.currentStreakDays,
            totalHours: analyticsRes.analytics.totalStudyHours,
          }));
        }
      } catch (error) {
        console.error("Dashboard API fetch failed", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-24 md:pb-8">
      {/* 1. Hero Banner with Greeting, Streak & Daily Goal Progress */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 border border-indigo-500/20 p-6 md:p-8 shadow-2xl text-white"
      >
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-12 w-64 h-64 bg-violet-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-bold tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-indigo-300 animate-pulse" />
              <span>Grounded AI Study Assistant Active</span>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight font-display text-white">
              Welcome back, Alex! 👋
            </h1>

            <p className="text-xs sm:text-sm text-indigo-100/90 leading-relaxed max-w-2xl">
              You are on a <span className="font-bold text-amber-400">{stats.studyStreakDays}-day study streak</span>! You've completed {stats.todayProgress}% of your target goals today.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link href="/notebooks">
                <Button size="md" className="gap-2 bg-indigo-600 hover:bg-indigo-500 text-white border-0 shadow-lg shadow-indigo-600/30">
                  <BookOpen className="w-4 h-4" />
                  New Note
                </Button>
              </Link>
              <Link href="/documents">
                <Button size="md" variant="secondary" className="gap-2 bg-white/10 hover:bg-white/20 text-white border-white/20">
                  <UploadCloud className="w-4 h-4 text-violet-300" />
                  Upload Lecture PDF
                </Button>
              </Link>
              <Link href="/ai-studio">
                <Button size="md" variant="outline" className="gap-2 text-indigo-200 border-indigo-400/30 hover:bg-indigo-500/20">
                  <Brain className="w-4 h-4 text-indigo-300" />
                  Ask AI Studio
                </Button>
              </Link>
            </div>
          </div>

          {/* Today's Goal Card */}
          <div className="lg:col-span-4 bg-white/10 backdrop-blur-xl border border-white/15 rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-indigo-200">Daily Study Target</span>
              <span className="font-bold text-emerald-400">{stats.todayProgress}%</span>
            </div>
            <Progress value={stats.todayProgress} indicatorClassName="bg-gradient-to-r from-indigo-400 to-emerald-400" />
            <div className="flex justify-between items-center text-[11px] text-indigo-200/80 font-medium">
              <span>{stats.totalHours} hrs total logged</span>
              <span className="flex items-center gap-1 text-amber-300 font-bold">
                <Flame className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {stats.studyStreakDays} Days
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* 2. Animated Statistic Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {loading ? (
          <>
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </>
        ) : (
          <>
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <Link href="/notebooks">
                <Card variant="glass" className="hover:border-indigo-500/50 transition-all cursor-pointer group hover:shadow-xl">
                  <CardContent className="flex items-center gap-3 sm:gap-4 p-4">
                    <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/30 group-hover:scale-110 transition-transform">
                      <BookOpen className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Active Notes</p>
                      <h4 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 font-display mt-0.5">
                        {recentNotes.length || stats.notesCount}
                      </h4>
                      <Badge variant="default" className="mt-1 text-[10px]">
                        Notion Editor
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <Link href="/documents">
                <Card variant="glass" className="hover:border-violet-500/50 transition-all cursor-pointer group hover:shadow-xl">
                  <CardContent className="flex items-center gap-3 sm:gap-4 p-4">
                    <div className="p-3 rounded-2xl bg-violet-50 dark:bg-violet-500/15 text-violet-600 dark:text-violet-400 border border-violet-200 dark:border-violet-500/30 group-hover:scale-110 transition-transform">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Vectorized Docs</p>
                      <h4 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 font-display mt-0.5">
                        {stats.documentsCount}
                      </h4>
                      <Badge variant="violet" className="mt-1 text-[10px]">
                        RAG Ingested
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <Link href="/planner">
                <Card variant="glass" className="hover:border-emerald-500/50 transition-all cursor-pointer group hover:shadow-xl">
                  <CardContent className="flex items-center gap-3 sm:gap-4 p-4">
                    <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 group-hover:scale-110 transition-transform">
                      <Calendar className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Pending Tasks</p>
                      <h4 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 font-display mt-0.5">
                        {upcomingTasks.length || stats.tasksPending}
                      </h4>
                      <Badge variant="emerald" className="mt-1 text-[10px]">
                        Kanban Tasks
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
              <Link href="/analytics">
                <Card variant="glass" className="hover:border-amber-500/50 transition-all cursor-pointer group hover:shadow-xl">
                  <CardContent className="flex items-center gap-3 sm:gap-4 p-4">
                    <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30 group-hover:scale-110 transition-transform">
                      <Flame className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Study Streak</p>
                      <h4 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 font-display mt-0.5">
                        {stats.studyStreakDays} Days
                      </h4>
                      <Badge variant="amber" className="mt-1 text-[10px]">
                        🔥 Top 5%
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          </>
        )}
      </div>

      {/* 3. AI Studio Quick Features */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link href="/ai-studio?tab=chat">
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 transition-all cursor-pointer shadow-xs flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  Grounded RAG Chat
                </h5>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Ask questions with source citations</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
          </motion.div>
        </Link>

        <Link href="/ai-studio?tab=flashcards">
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-violet-500 transition-all cursor-pointer shadow-xs flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-violet-50 dark:bg-violet-500/20 text-violet-600 dark:text-violet-400">
                <Brain className="w-5 h-5" />
              </div>
              <div>
                <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                  3D AI Flashcards
                </h5>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Spaced repetition memory deck</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-violet-600 group-hover:translate-x-1 transition-all" />
          </motion.div>
        </Link>

        <Link href="/ai-studio?tab=quiz">
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 transition-all cursor-pointer shadow-xs flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                <HelpCircle className="w-5 h-5" />
              </div>
              <div>
                <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  Practice Quizzes
                </h5>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">MCQs with step explanations</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all" />
          </motion.div>
        </Link>
      </div>

      {/* 4. Main Feed Grid: Recent Notes & Upcoming Deadlines Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Block Notes Carousel / List */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 font-display">
              <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Recent Notebooks
            </h3>
            <Link href="/notebooks" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {loading ? (
              <CardSkeleton />
            ) : (
              recentNotes.map((note) => (
                <Link key={note.id} href="/notebooks">
                  <motion.div
                    whileHover={{ x: 4 }}
                    className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/40 transition-all flex items-center justify-between group shadow-xs cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {note.title}
                        </h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                          Notion-style block notes • Multi-column canvas
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-[10px]">
                      Active
                    </Badge>
                  </motion.div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Upcoming Tasks Timeline */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 font-display">
              <ListTodo className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              Upcoming Tasks
            </h3>
            <Link href="/planner" className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1">
              Planner <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {loading ? (
              <CardSkeleton />
            ) : (
              upcomingTasks.map((task) => (
                <Link key={task.id} href="/planner">
                  <motion.div
                    whileHover={{ x: 4 }}
                    className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500/40 transition-all flex items-center justify-between group shadow-xs cursor-pointer"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                          {task.title}
                        </h4>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 pl-6">
                        {task.courseName || "General Course"}
                      </p>
                    </div>
                    <Badge variant={task.priority === "URGENT" || task.priority === "HIGH" ? "rose" : "emerald"} className="text-[10px]">
                      {task.priority || "MEDIUM"}
                    </Badge>
                  </motion.div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 5. Floating Action Button (FAB) for Mobile & Desktop Quick Actions */}
      <div className="fixed bottom-20 right-6 md:bottom-8 md:right-8 z-40">
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowQuickActionModal(true)}
          className="w-14 h-14 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-2xl flex items-center justify-center border border-white/20 focus:outline-none"
        >
          <Plus className="w-7 h-7" />
        </motion.button>
      </div>

      {/* Quick Action Modal */}
      <AnimatePresence>
        {showQuickActionModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 font-display">
                  Create New Action
                </h3>
                <button
                  onClick={() => setShowQuickActionModal(false)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm font-bold p-1"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3">
                <Link href="/notebooks" onClick={() => setShowQuickActionModal(false)}>
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 transition-all flex items-center gap-3 cursor-pointer">
                    <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">Create Block Note</h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">Notion canvas editor</p>
                    </div>
                  </div>
                </Link>

                <Link href="/documents" onClick={() => setShowQuickActionModal(false)}>
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 hover:border-violet-500 transition-all flex items-center gap-3 cursor-pointer">
                    <UploadCloud className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">Upload PDF Document</h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">RAG Vector ingestion</p>
                    </div>
                  </div>
                </Link>

                <Link href="/planner" onClick={() => setShowQuickActionModal(false)}>
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 transition-all flex items-center gap-3 cursor-pointer">
                    <Calendar className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">Add Study Task</h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">Smart Kanban board</p>
                    </div>
                  </div>
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
