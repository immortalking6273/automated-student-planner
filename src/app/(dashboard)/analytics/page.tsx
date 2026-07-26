"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  BarChart3,
  Flame,
  Clock,
  Brain,
  Share2,
  Sparkles,
  TrendingUp,
  Award,
  Users,
  UserPlus,
  Target,
  Trophy,
  CheckCircle2,
  Calendar,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function AnalyticsPage() {
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareEmail, setShareEmail] = useState("");
  const [shareAccess, setShareAccess] = useState<"VIEWER" | "EDITOR">("VIEWER");
  const [sharedUsers, setSharedUsers] = useState([
    { email: "alex.partner@university.edu", access: "EDITOR" },
  ]);

  const handleShare = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shareEmail.trim()) return;
    setSharedUsers([...sharedUsers, { email: shareEmail, access: shareAccess }]);
    setShareEmail("");
    alert(`Workspace shared with ${shareEmail}`);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-24 md:pb-8">
      {/* 1. Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2 font-display">
            <BarChart3 className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            Study Analytics & Progress Reports
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track study time, active streaks, quiz accuracy, and share workspaces with peers.
          </p>
        </div>

        <Button
          size="md"
          className="gap-2 bg-gradient-to-r from-amber-600 to-indigo-600 text-white border-0 shadow-md"
          onClick={() => setShowShareModal(true)}
        >
          <Share2 className="w-4 h-4" />
          Share Workspace
        </Button>
      </motion.div>

      {/* 2. Top Metric Cards with Circular SVG Progress Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Streak Card */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <Card variant="glass" className="rounded-3xl shadow-xs">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30">
                <Flame className="w-6 h-6 fill-amber-500" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Study Streak</p>
                <h4 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-0.5 font-display">5 Days 🔥</h4>
                <Badge variant="amber" className="text-[10px] mt-1">
                  Personal Best
                </Badge>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Study Hours Card */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <Card variant="glass" className="rounded-3xl shadow-xs">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/30">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Total Study Hours</p>
                <h4 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-0.5 font-display">18.5 Hours</h4>
                <Badge variant="violet" className="text-[10px] mt-1">
                  +4.2 hrs this week
                </Badge>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Quiz Accuracy with Circular Progress SVG */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card variant="glass" className="rounded-3xl shadow-xs">
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Quiz Mastery</p>
                <h4 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-0.5 font-display">88%</h4>
                <Badge variant="emerald" className="text-[10px] mt-1">
                  Mastery Level High
                </Badge>
              </div>
              {/* SVG Ring Progress */}
              <div className="relative w-12 h-12 flex items-center justify-center">
                <svg className="w-12 h-12 transform -rotate-90">
                  <circle cx="24" cy="24" r="18" stroke="currentColor" strokeWidth="4" className="text-slate-200 dark:text-slate-800" fill="transparent" />
                  <circle
                    cx="24"
                    cy="24"
                    r="18"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeDasharray="113"
                    strokeDashoffset="13"
                    className="text-emerald-500 transition-all duration-1000"
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>
                <Brain className="w-4 h-4 text-emerald-500 absolute" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Flashcards Mastered */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Card variant="glass" className="rounded-3xl shadow-xs">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="p-3 rounded-2xl bg-violet-50 dark:bg-violet-500/15 text-violet-600 dark:text-violet-400 border border-violet-200 dark:border-violet-500/30">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Flashcards Mastered</p>
                <h4 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-0.5 font-display">42 Cards</h4>
                <Badge variant="violet" className="text-[10px] mt-1">
                  SM-2 Scheduled
                </Badge>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* 3. Subject Distribution & AI Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Subject Breakdown Bar Chart */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <Card variant="default" className="rounded-3xl shadow-xs">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2 font-display">
                <TrendingUp className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Weekly Course Time Distribution
              </CardTitle>
              <CardDescription>Hours dedicated to each course this week.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold text-slate-800 dark:text-slate-300">
                  <span>Computer Science (CS101)</span>
                  <span>9.5 hrs (51%)</span>
                </div>
                <Progress value={51} indicatorClassName="bg-indigo-500" />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold text-slate-800 dark:text-slate-300">
                  <span>Mathematics (MATH201)</span>
                  <span>5.0 hrs (27%)</span>
                </div>
                <Progress value={27} indicatorClassName="bg-emerald-500" />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold text-slate-800 dark:text-slate-300">
                  <span>Physics & Mechanics</span>
                  <span>4.0 hrs (22%)</span>
                </div>
                <Progress value={22} indicatorClassName="bg-amber-500" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Personalized AI Recommendations */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card variant="glass" className="border-indigo-200 dark:border-indigo-500/30 rounded-3xl shadow-xs">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2 text-indigo-700 dark:text-indigo-300 font-display">
                <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Personalized AI Recommendations
              </CardTitle>
              <CardDescription>Generated based on your quiz errors and document history.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 text-xs text-indigo-900 dark:text-indigo-200 space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-indigo-700 dark:text-indigo-300">
                  📌 Priority Study Tip
                </div>
                <p className="leading-relaxed font-medium">
                  Review <strong>Virtual Memory page faults</strong> in Operating Systems before Friday&apos;s assignment. You missed 1 page fault question in your last practice quiz.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-xs text-emerald-900 dark:text-emerald-200 space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
                  💡 Flashcard Spaced Repetition Queue
                </div>
                <p className="leading-relaxed font-medium">
                  You have 4 flashcards due for review in <strong>Data Structures & Algorithms</strong> to maintain your 90%+ mastery rating.
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* 4. Achievements & Badges Grid */}
      <Card variant="default" className="rounded-3xl shadow-xs">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2 font-display">
            <Trophy className="w-5 h-5 text-amber-500" />
            Unlocked Achievements & Streaks
          </CardTitle>
          <CardDescription>Badges earned through consistent study sessions.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { title: "5-Day Fire Streak", desc: "Studied 5 consecutive days", badge: "🔥 Fire Master" },
              { title: "Quiz Ninja", desc: "Scored 85%+ on 3 practice quizzes", badge: "🎯 Accuracy" },
              { title: "Vector Scholar", desc: "Uploaded 5+ course PDFs", badge: "📚 RAG Expert" },
            ].map((achieve, i) => (
              <div key={i} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{achieve.title}</span>
                  <Badge variant="amber" className="text-[10px]">
                    {achieve.badge}
                  </Badge>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{achieve.desc}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 5. Workspace Share Modal */}
      <AnimatePresence>
        {showShareModal && (
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 font-display">
                  <Users className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  Share Workspace & Collaborate
                </h3>
                <button
                  onClick={() => setShowShareModal(false)}
                  className="p-1 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Invite peers to view or edit study notes together.</p>

              <form onSubmit={handleShare} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Peer Email Address</label>
                  <input
                    type="email"
                    value={shareEmail}
                    onChange={(e) => setShareEmail(e.target.value)}
                    placeholder="peer@university.edu"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Access Level Permission</label>
                  <select
                    value={shareAccess}
                    onChange={(e) => setShareAccess(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 cursor-pointer"
                  >
                    <option value="VIEWER">Can View</option>
                    <option value="EDITOR">Can Edit</option>
                  </select>
                </div>

                <Button size="sm" type="submit" className="w-full gap-2 mt-2 bg-indigo-600 hover:bg-indigo-500 text-white border-0">
                  <UserPlus className="w-4 h-4" />
                  Send Invitation
                </Button>
              </form>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <div className="text-xs font-bold text-slate-700 dark:text-slate-300">Active Collaborators:</div>
                {sharedUsers.map((u, i) => (
                  <div key={i} className="flex justify-between items-center text-xs p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-800 dark:text-slate-300 truncate font-medium">{u.email}</span>
                    <Badge variant="violet" className="text-[10px]">
                      {u.access}
                    </Badge>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
