"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BlockEditor } from "@/components/editor/block-editor";
import { Badge } from "@/components/ui/badge";
import {
  Folder,
  FolderOpen,
  FileText,
  Plus,
  BookOpen,
  Search,
  FileCheck,
  Pin,
  Clock,
  Sparkles,
  ChevronDown,
  ChevronRight,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NoteItem {
  id: string;
  title: string;
  folderId?: string;
  isPinned?: boolean;
  updatedAt: string;
  tag?: string;
}

export default function NotebooksPage() {
  const [notes, setNotes] = useState<NoteItem[]>([
    {
      id: "note-1",
      title: "Operating Systems Chapter 4 Notes",
      folderId: "f1",
      isPinned: true,
      updatedAt: "2 mins ago",
      tag: "OS",
    },
    {
      id: "note-2",
      title: "Linear Algebra Exam Revision",
      folderId: "f2",
      isPinned: true,
      updatedAt: "1 hour ago",
      tag: "Math",
    },
    {
      id: "note-3",
      title: "Data Structures & Algorithms Cheatsheet",
      folderId: "f1",
      isPinned: false,
      updatedAt: "Yesterday",
      tag: "CS",
    },
    {
      id: "note-4",
      title: "Software Engineering System Architecture",
      folderId: "f1",
      isPinned: false,
      updatedAt: "3 days ago",
      tag: "SE",
    },
  ]);

  const [activeNoteId, setActiveNoteId] = useState("note-1");
  const [isSideBySideOpen, setIsSideBySideOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTagFilter, setActiveTagFilter] = useState<string | null>(null);
  const [isFolderExpanded, setIsFolderExpanded] = useState(true);

  const activeNote = notes.find((n) => n.id === activeNoteId) || notes[0];

  const createNewNote = () => {
    const newNote: NoteItem = {
      id: `note-${Date.now()}`,
      title: "Untitled Study Note",
      updatedAt: "Just now",
      isPinned: false,
      tag: "General",
    };
    setNotes([newNote, ...notes]);
    setActiveNoteId(newNote.id);
  };

  const togglePinNote = (e: React.MouseEvent, noteId: string) => {
    e.stopPropagation();
    setNotes(
      notes.map((n) => (n.id === noteId ? { ...n, isPinned: !n.isPinned } : n))
    );
  };

  const filteredNotes = notes.filter((n) => {
    const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTag = !activeTagFilter || n.tag === activeTagFilter;
    return matchesSearch && matchesTag;
  });

  const pinnedNotes = filteredNotes.filter((n) => n.isPinned);
  const unpinnedNotes = filteredNotes.filter((n) => !n.isPinned);
  const availableTags = Array.from(new Set(notes.map((n) => n.tag).filter((t): t is string => Boolean(t))));

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-6.5rem)] gap-4 max-w-7xl mx-auto overflow-hidden">
      {/* 1. Folder & Notes Explorer Sidebar */}
      <motion.div
        initial={{ opacity: 0, x: -15 }}
        animate={{ opacity: 1, x: 0 }}
        className="w-full lg:w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl flex flex-col p-4 space-y-4 shrink-0 overflow-y-auto shadow-sm"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100 font-display">
            <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Notes Explorer</span>
          </div>
          <button
            onClick={createNewNote}
            className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/30 transition-all"
            title="Create New Note"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Filters */}
        <div className="space-y-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            />
          </div>

          {/* Tag Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-[11px]">
            <button
              onClick={() => setActiveTagFilter(null)}
              className={cn(
                "px-2.5 py-1 rounded-full font-semibold shrink-0 transition-colors",
                !activeTagFilter
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
              )}
            >
              All
            </button>
            {availableTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setActiveTagFilter(tag === activeTagFilter ? null : tag)}
                className={cn(
                  "px-2.5 py-1 rounded-full font-semibold shrink-0 transition-colors",
                  tag === activeTagFilter
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200"
                )}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Folder Hierarchy & Pinned Notes */}
        <div className="space-y-4 text-xs overflow-y-auto flex-1 pr-1">
          {/* Pinned Notes Section */}
          {pinnedNotes.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider px-1">
                <Pin className="w-3 h-3 fill-amber-500" />
                <span>Pinned Notes</span>
              </div>
              <div className="space-y-1">
                {pinnedNotes.map((note) => (
                  <button
                    key={note.id}
                    onClick={() => setActiveNoteId(note.id)}
                    className={cn(
                      "w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all group",
                      activeNoteId === note.id
                        ? "bg-indigo-50 dark:bg-indigo-600/20 text-indigo-700 dark:text-indigo-300 font-bold border border-indigo-200 dark:border-indigo-500/30 shadow-xs"
                        : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60"
                    )}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <FileText className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                      <span className="truncate">{note.title}</span>
                    </div>
                    <Pin
                      onClick={(e) => togglePinNote(e, note.id)}
                      className="w-3.5 h-3.5 text-amber-500 fill-amber-500 hover:scale-110 transition-transform shrink-0"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Folder Hierarchy Tree */}
          <div className="space-y-1.5">
            <button
              onClick={() => setIsFolderExpanded(!isFolderExpanded)}
              className="w-full flex items-center justify-between p-1.5 text-slate-600 dark:text-slate-400 font-bold uppercase text-[10px] tracking-wider hover:text-slate-900 dark:hover:text-slate-100"
            >
              <div className="flex items-center gap-2">
                {isFolderExpanded ? (
                  <FolderOpen className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                ) : (
                  <Folder className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                )}
                <span>Computer Science Course</span>
              </div>
              {isFolderExpanded ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
            </button>

            {isFolderExpanded && (
              <div className="pl-3 space-y-1 border-l border-slate-200 dark:border-slate-800 ml-2">
                {unpinnedNotes.map((note) => (
                  <button
                    key={note.id}
                    onClick={() => setActiveNoteId(note.id)}
                    className={cn(
                      "w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all group",
                      activeNoteId === note.id
                        ? "bg-indigo-50 dark:bg-indigo-600/20 text-indigo-700 dark:text-indigo-300 font-bold border border-indigo-200 dark:border-indigo-500/30 shadow-xs"
                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200"
                    )}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <FileText className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{note.title}</span>
                    </div>
                    <Pin
                      onClick={(e) => togglePinNote(e, note.id)}
                      className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 opacity-0 group-hover:opacity-100 hover:text-amber-500 transition-opacity shrink-0"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* 2. Main Notion-Style Editor Canvas Area */}
      <div className="flex-1 flex gap-4 overflow-hidden">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex-1 h-full bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm overflow-y-auto"
        >
          <BlockEditor
            key={activeNote.id}
            noteId={activeNote.id}
            initialTitle={activeNote.title}
            onToggleSideBySide={() => setIsSideBySideOpen(!isSideBySideOpen)}
            isSideBySideOpen={isSideBySideOpen}
          />
        </motion.div>

        {/* 3. Side-by-Side Reference Viewer */}
        <AnimatePresence>
          {isSideBySideOpen && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl flex flex-col p-5 space-y-4 overflow-y-auto shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-slate-100 font-display">
                  <FileCheck className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                  <span>Reference Material</span>
                </div>
                <button
                  onClick={() => setIsSideBySideOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                <Badge variant="violet" className="text-[10px]">
                  OS_Lec4_VirtualMemory.pdf
                </Badge>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-mono pt-1">
                  &quot;Virtual memory decouples physical memory from user logical memory. Page tables map logical pages to physical frames with O(1) translation lookup.&quot;
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 text-xs text-indigo-800 dark:text-indigo-300 font-medium space-y-1">
                <div className="flex items-center gap-1.5 font-bold">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Side-by-Side Reference</span>
                </div>
                <p className="text-[11px] leading-relaxed text-indigo-700/90 dark:text-indigo-300/90">
                  Refer to your uploaded lecture documents on the right panel while building block notes on the left canvas.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
