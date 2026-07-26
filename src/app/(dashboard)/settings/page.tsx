"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Settings,
  Cpu,
  Database,
  User,
  CheckCircle2,
  Save,
  ShieldCheck,
  Bell,
  HardDrive,
  Sparkles,
  Key,
  Moon,
  Sun,
  Laptop,
  Lock,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const [selectedProvider, setSelectedProvider] = useState("gemini");
  const [userName, setUserName] = useState("Student User");
  const [userEmail, setUserEmail] = useState("student@asp.edu");
  const [saveStatus, setSaveStatus] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [emailDigest, setEmailDigest] = useState(true);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveStatus(true);
    setTimeout(() => setSaveStatus(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-24 md:pb-8">
      {/* 1. Header with Profile Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4"
      >
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center font-extrabold text-xl font-display shadow-lg border border-indigo-400/30">
            SU
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold font-display">{userName}</h2>
              <Badge variant="violet" className="text-[10px]">
                Pro Student
              </Badge>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{userEmail}</p>
          </div>
        </div>

        <Button size="sm" onClick={handleSave} className="gap-2 bg-indigo-600 hover:bg-indigo-500 text-white border-0 shadow-md">
          <Save className="w-4 h-4" />
          Save Changes
        </Button>
      </motion.div>

      {/* 2. Main Grid of Polished Settings Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile & Account Management */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <Card variant="default" className="rounded-3xl shadow-xs h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base font-display">
                <User className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Account & Profile Information
              </CardTitle>
              <CardDescription>Update your personal account details.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  />
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <Button type="submit" size="sm" className="gap-2 bg-indigo-600 hover:bg-indigo-500 text-white border-0">
                    <Save className="w-4 h-4" />
                    Save Profile
                  </Button>
                  {saveStatus && (
                    <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> Saved!
                    </span>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>

        {/* AI Provider Configuration */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <Card variant="default" className="rounded-3xl shadow-xs h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base font-display">
                <Cpu className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Primary AI Model Provider
              </CardTitle>
              <CardDescription>Select the active LLM provider for RAG Chat & AI Studio.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Active Provider</label>
                <select
                  value={selectedProvider}
                  onChange={(e) => setSelectedProvider(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 cursor-pointer"
                >
                  <option value="gemini">Google Gemini 1.5 Pro (Primary)</option>
                  <option value="openai">OpenAI GPT-4o (Pluggable)</option>
                  <option value="ollama">Ollama Local Llama 3 (Offline)</option>
                  <option value="groq">Groq Llama 3 70B (Fast)</option>
                </select>
              </div>

              <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 text-xs text-indigo-900 dark:text-indigo-200 font-medium">
                <div className="font-bold mb-1">Provider Abstraction Status:</div>
                Active model is <strong>{selectedProvider.toUpperCase()}</strong>. Provider switching requires zero database schema changes.
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Database & Infrastructure Metrics */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card variant="default" className="rounded-3xl shadow-xs h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base font-display">
                <Database className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                Database & Storage Metrics
              </CardTitle>
              <CardDescription>PostgreSQL, pgvector, and local storage engine status.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">ORM & Database</span>
                <span className="text-slate-900 dark:text-slate-200 font-medium">Prisma ORM (PostgreSQL 16)</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Vector Index Engine</span>
                <Badge variant="emerald" className="text-[10px]">
                  <CheckCircle2 className="w-3 h-3" /> pgvector HNSW
                </Badge>
              </div>
              <div className="flex justify-between items-center p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">File Storage Engine</span>
                <span className="text-slate-900 dark:text-slate-300 font-medium">Local Uploads Directory</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Security & Authentication */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Card variant="default" className="rounded-3xl shadow-xs h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base font-display">
                <ShieldCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Security & Authentication
              </CardTitle>
              <CardDescription>JWT session controls & password security options.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Password Hashing</span>
                <span className="text-slate-900 dark:text-slate-200 font-mono">Bcrypt (12 Rounds)</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">JWT Token Expiry</span>
                <span className="text-slate-900 dark:text-slate-200 font-mono">7 Days Signed</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Input XSS Protection</span>
                <Badge variant="emerald" className="text-[10px]">
                  Enforced
                </Badge>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
