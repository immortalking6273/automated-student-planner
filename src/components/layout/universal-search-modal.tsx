"use client";

import React, { useState, useEffect } from "react";
import { Search, FileText, BookOpen, Calendar, Sparkles, Folder, X, ArrowRight } from "lucide-react";
import { clsx } from "clsx";

interface SearchResultItem {
  id: string;
  type: "note" | "document" | "task" | "ai";
  title: string;
  subtitle: string;
  href: string;
}

export function UniversalSearchModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "note" | "document" | "task">("all");

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        isOpen ? onClose() : null;
      }
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const mockItems: SearchResultItem[] = [
    { id: "1", type: "note", title: "Operating Systems Chapter 4 Notes", subtitle: "Updated 2 mins ago in Computer Science", href: "/notebooks" },
    { id: "2", type: "document", title: "OS_Lecture4_VirtualMemory.pdf", subtitle: "14 pages • Ingested & Chunked", href: "/documents" },
    { id: "3", type: "task", title: "Review Red-Black Tree algorithm", subtitle: "Due Tomorrow • High Priority", href: "/planner" },
    { id: "4", type: "ai", title: "Virtual Memory Flashcard Deck", subtitle: "6 cards generated • Flashcard Deck", href: "/ai-studio" },
  ];

  const filtered = mockItems.filter((item) => {
    const matchesFilter = activeFilter === "all" || item.type === activeFilter;
    const matchesQuery = item.title.toLowerCase().includes(query.toLowerCase()) || item.subtitle.toLowerCase().includes(query.toLowerCase());
    return matchesFilter && matchesQuery;
  });

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-start justify-center pt-20 p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3 border-b border-slate-800 gap-3">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes, documents, tasks, AI studio..."
            className="flex-1 bg-transparent text-sm text-slate-100 focus:outline-none placeholder-slate-500"
            autoFocus
          />
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-200">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 px-4 py-2 bg-slate-950/60 border-b border-slate-800/80 text-xs">
          <button
            onClick={() => setActiveFilter("all")}
            className={clsx(
              "px-2.5 py-1 rounded-lg font-medium transition-all",
              activeFilter === "all" ? "bg-indigo-600 text-white" : "text-slate-400 hover:bg-slate-800"
            )}
          >
            All
          </button>
          <button
            onClick={() => setActiveFilter("note")}
            className={clsx(
              "px-2.5 py-1 rounded-lg font-medium transition-all",
              activeFilter === "note" ? "bg-indigo-600 text-white" : "text-slate-400 hover:bg-slate-800"
            )}
          >
            Notes
          </button>
          <button
            onClick={() => setActiveFilter("document")}
            className={clsx(
              "px-2.5 py-1 rounded-lg font-medium transition-all",
              activeFilter === "document" ? "bg-indigo-600 text-white" : "text-slate-400 hover:bg-slate-800"
            )}
          >
            Documents
          </button>
          <button
            onClick={() => setActiveFilter("task")}
            className={clsx(
              "px-2.5 py-1 rounded-lg font-medium transition-all",
              activeFilter === "task" ? "bg-indigo-600 text-white" : "text-slate-400 hover:bg-slate-800"
            )}
          >
            Tasks
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filtered.length > 0 ? (
            filtered.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={onClose}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-800/60 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={clsx(
                      "w-8 h-8 rounded-lg flex items-center justify-center text-xs shrink-0 border",
                      item.type === "note" && "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
                      item.type === "document" && "bg-violet-500/10 text-violet-400 border-violet-500/20",
                      item.type === "task" && "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
                      item.type === "ai" && "bg-amber-500/10 text-amber-400 border-amber-500/20"
                    )}
                  >
                    {item.type === "note" && <BookOpen className="w-4 h-4" />}
                    {item.type === "document" && <FileText className="w-4 h-4" />}
                    {item.type === "task" && <Calendar className="w-4 h-4" />}
                    {item.type === "ai" && <Sparkles className="w-4 h-4" />}
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-100 group-hover:text-indigo-300 transition-colors">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{item.subtitle}</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-indigo-400 transition-colors" />
              </a>
            ))
          ) : (
            <div className="p-8 text-center text-xs text-slate-500">No matching search results found.</div>
          )}
        </div>
      </div>
    </div>
  );
}
