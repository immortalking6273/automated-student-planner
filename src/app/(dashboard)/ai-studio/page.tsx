"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Sparkles,
  MessageSquare,
  Layers,
  HelpCircle,
  Network,
  FileText,
  Send,
  RotateCw,
  CheckCircle2,
  BookOpen,
  ChevronRight,
  Lightbulb,
  X,
  Copy,
  ThumbsUp,
  Brain,
  Share2,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatMsg {
  role: "user" | "assistant";
  text: string;
  citations?: Array<{ docTitle: string; pageNum?: number; snippet: string }>;
}

export default function AIStudioPage() {
  const [activeTab, setActiveTab] = useState<"chat" | "flashcards" | "quiz" | "mindmap" | "summary">("chat");

  // RAG Chat State
  const [chatPrompt, setChatPrompt] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      text: "Hello! I am ASP Grounded AI Assistant. Ask any question about your uploaded course materials. I will answer strictly using your document context with verifiable source citations.",
    },
  ]);

  // Flashcards State
  const [currentCardIdx, setCurrentCardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const flashcardDeck = [
    {
      front: "What is Virtual Memory?",
      back: "A memory management technique that decouples logical memory from physical RAM using page tables.",
    },
    {
      front: "What is the role of the MMU (Memory Management Unit)?",
      back: "Hardware component that translates virtual memory addresses into physical RAM addresses.",
    },
    {
      front: "What is a Page Fault?",
      back: "An interrupt raised by hardware when a program accesses a page that is not currently mapped in RAM.",
    },
    {
      front: "What is Reciprocal Rank Fusion (RRF)?",
      back: "An algorithm that merges rank outputs from vector search and keyword search based on reciprocal rank positions.",
    },
  ];

  // Quiz State
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const quizQuestion = {
    question: "Which component translates virtual addresses to physical RAM addresses?",
    options: ["CPU Cache", "Memory Management Unit (MMU)", "ALU", "Hard Drive Controller"],
    correctAnswer: "Memory Management Unit (MMU)",
    explanation: "The MMU is dedicated hardware responsible for translating virtual logical addresses to physical memory locations.",
  };

  const handleSendChat = (userText: string) => {
    if (!userText.trim() || chatLoading) return;

    setChatPrompt("");
    setChatMessages((prev) => [...prev, { role: "user", text: userText }]);
    setChatLoading(true);

    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: `Virtual memory separates user logical memory from physical storage. Page tables map 4KB virtual pages to physical frame slots with O(1) translation lookup. [Doc: OS_Lecture4.pdf, Page: 14]`,
          citations: [
            {
              docTitle: "OS_Lecture4.pdf",
              pageNum: 14,
              snippet: "Virtual memory decouples physical memory from user logical memory...",
            },
          ],
        },
      ]);
      setChatLoading(false);
    }, 800);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-24 md:pb-8">
      {/* 1. Header Banner & Tool Navigation Tabs */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2 font-display">
            <Sparkles className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            NotebookLM RAG AI Studio
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Grounded multi-document chat, 3D flashcard decks, practice quizzes, and mind maps.
          </p>
        </div>

        {/* Studio Tool Tabs */}
        <div className="flex items-center gap-1 p-1 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs shadow-xs overflow-x-auto">
          {[
            { id: "chat", label: "RAG Chat", icon: MessageSquare },
            { id: "flashcards", label: "Flashcards", icon: Layers },
            { id: "quiz", label: "Practice Quiz", icon: HelpCircle },
            { id: "mindmap", label: "Mind Map", icon: Network },
            { id: "summary", label: "Summarizer", icon: FileText },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-2 rounded-xl font-bold transition-all whitespace-nowrap",
                  activeTab === tab.id
                    ? "bg-indigo-600 text-white shadow-md"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* 2. RAG Multi-Document Chat (NotebookLM / ChatGPT Style) */}
      {activeTab === "chat" && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <Card variant="glass" className="h-[calc(100vh-14rem)] flex flex-col overflow-hidden rounded-3xl shadow-xs">
            <CardHeader className="py-3 px-6 border-b border-slate-100 dark:border-slate-800 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Context: All Workspace Documents (3 Indexed)</span>
              </div>
              <Badge variant="violet" className="text-[10px]">
                Gemini 1.5 Pro + pgvector
              </Badge>
            </CardHeader>

            {/* Chat Messages Stream */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {chatMessages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn("flex flex-col max-w-3xl", msg.role === "user" ? "ml-auto items-end" : "mr-auto items-start")}
                >
                  <div
                    className={cn(
                      "p-4 rounded-3xl text-xs sm:text-sm leading-relaxed shadow-xs",
                      msg.role === "user"
                        ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-br-xs font-medium"
                        : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-xs"
                    )}
                  >
                    <p>{msg.text}</p>

                    {/* Inline Verifiable Citations */}
                    {msg.citations && msg.citations.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                        <span className="text-[10px] uppercase font-bold text-indigo-600 dark:text-indigo-400 tracking-wider">
                          Verifiable Source Citations:
                        </span>
                        {msg.citations.map((c, cIdx) => (
                          <div
                            key={cIdx}
                            className="flex items-center gap-2 text-[11px] bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                          >
                            <BookOpen className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                            <span className="font-semibold text-slate-900 dark:text-slate-200">{c.docTitle}</span>
                            {c.pageNum && <span className="text-slate-400">(Page {c.pageNum})</span>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}

              {chatLoading && (
                <div className="flex items-center gap-2 text-xs text-indigo-600 dark:text-indigo-400 font-bold p-2">
                  <Sparkles className="w-4 h-4 animate-spin" />
                  Searching vectorized documents & building grounded answer...
                </div>
              )}
            </div>

            {/* Prompt Suggestions */}
            <div className="px-6 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar border-t border-slate-100 dark:border-slate-800 text-[11px]">
              <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              {[
                "Summarize Virtual Memory Chapter",
                "Explain Page Fault Interrupts",
                "What is Reciprocal Rank Fusion?",
              ].map((chip, i) => (
                <button
                  key={i}
                  onClick={() => handleSendChat(chip)}
                  className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-600/20 shrink-0 transition-colors"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Input Prompt Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendChat(chatPrompt);
              }}
              className="p-4 border-t border-slate-100 dark:border-slate-800 bg-white/60 dark:bg-slate-950/60 flex items-center gap-3"
            >
              <input
                type="text"
                value={chatPrompt}
                onChange={(e) => setChatPrompt(e.target.value)}
                placeholder="Ask a question about your uploaded course materials..."
                className="flex-1 px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              />
              <Button type="submit" size="md" disabled={chatLoading || !chatPrompt.trim()} className="gap-2 bg-indigo-600 hover:bg-indigo-500 text-white border-0 shadow-md">
                <Send className="w-4 h-4" />
                Ask RAG
              </Button>
            </form>
          </Card>
        </motion.div>
      )}

      {/* 3. 3D Flashcards Generator */}
      {activeTab === "flashcards" && (
        <div className="space-y-6 max-w-xl mx-auto py-6">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <span>Card {currentCardIdx + 1} of {flashcardDeck.length}</span>
            <span>Click card to flip 3D view</span>
          </div>

          <motion.div
            onClick={() => setIsFlipped(!isFlipped)}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            className={cn(
              "h-64 rounded-3xl p-8 border cursor-pointer transition-all duration-500 flex flex-col justify-between select-none shadow-2xl",
              isFlipped
                ? "bg-gradient-to-tr from-indigo-900 via-indigo-950 to-slate-900 border-indigo-400/40 text-indigo-100"
                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
            )}
          >
            <div className="flex justify-between items-center text-xs font-semibold">
              <span className="uppercase text-[10px] tracking-wider text-indigo-600 dark:text-indigo-400 font-mono font-bold">
                {isFlipped ? "Answer / Concept Explanation" : "Question / Prompt"}
              </span>
              <RotateCw className="w-4 h-4 text-slate-400" />
            </div>

            <div className="text-center font-bold text-base md:text-lg leading-relaxed font-display">
              {isFlipped ? flashcardDeck[currentCardIdx].back : flashcardDeck[currentCardIdx].front}
            </div>

            <div className="text-center text-[10px] text-slate-400">Tap card to flip</div>
          </motion.div>

          <div className="flex justify-between gap-4">
            <Button
              variant="secondary"
              size="md"
              disabled={currentCardIdx === 0}
              onClick={() => {
                setCurrentCardIdx((prev) => prev - 1);
                setIsFlipped(false);
              }}
            >
              Previous Card
            </Button>
            <Button
              size="md"
              className="bg-indigo-600 hover:bg-indigo-500 text-white border-0"
              disabled={currentCardIdx === flashcardDeck.length - 1}
              onClick={() => {
                setCurrentCardIdx((prev) => prev + 1);
                setIsFlipped(false);
              }}
            >
              Next Card
            </Button>
          </div>
        </div>
      )}

      {/* 4. Practice Quiz Engine */}
      {activeTab === "quiz" && (
        <Card variant="default" className="max-w-2xl mx-auto rounded-3xl shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-display">Practice Question 1 of 5</CardTitle>
            <CardDescription>{quizQuestion.question}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              {quizQuestion.options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedOption(opt)}
                  className={cn(
                    "w-full text-left p-3.5 rounded-2xl border text-xs sm:text-sm font-semibold transition-all flex items-center justify-between",
                    selectedOption === opt
                      ? "bg-indigo-50 dark:bg-indigo-600/20 border-indigo-500 text-indigo-700 dark:text-indigo-300"
                      : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700"
                  )}
                >
                  <span>{opt}</span>
                  {selectedOption === opt && <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />}
                </button>
              ))}
            </div>

            {!quizSubmitted ? (
              <Button
                size="md"
                className="w-full mt-4 bg-indigo-600 hover:bg-indigo-500 text-white border-0"
                disabled={!selectedOption}
                onClick={() => setQuizSubmitted(true)}
              >
                Submit Answer
              </Button>
            ) : (
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold">
                  <CheckCircle2 className="w-4 h-4" /> Correct Answer!
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-medium">{quizQuestion.explanation}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* 5. Mind Map Visualizer */}
      {activeTab === "mindmap" && (
        <Card variant="glass" className="p-8 rounded-3xl shadow-xs">
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-6 flex items-center gap-2 font-display">
            <Network className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Topic Mind Map Breakdown
          </h3>

          <div className="space-y-6 max-w-xl mx-auto">
            <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-extrabold text-center shadow-xl font-display">
              Operating Systems & Computer Architecture
            </div>

            <div className="grid grid-cols-2 gap-4 pl-4 border-l-2 border-indigo-300 dark:border-indigo-500/30">
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 shadow-xs">
                <div className="font-bold text-xs text-indigo-600 dark:text-indigo-300">Memory Management</div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400 font-mono">• Virtual Memory</div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400 font-mono">• Page Fault Interrupts</div>
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 shadow-xs">
                <div className="font-bold text-xs text-violet-600 dark:text-violet-300">RAG Vector Architecture</div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400 font-mono">• 768-dim Embeddings</div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400 font-mono">• RRF Hybrid Search</div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* 6. Summarizer */}
      {activeTab === "summary" && (
        <Card variant="default" className="space-y-6 p-6 max-w-3xl mx-auto rounded-3xl shadow-xs">
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 font-display">Chapter Summary & Revision Guide</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Generated from OS_Lecture4.pdf</p>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-bold text-indigo-700 dark:text-indigo-300 font-display">Overview</h4>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
              Virtual memory is a key abstraction provided by operating systems to separate user logical memory from physical RAM. By dividing logical memory into fixed-size pages and physical memory into frames, systems achieve high memory utilization while shielding applications from hardware boundaries.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-bold text-emerald-700 dark:text-emerald-300 font-display">Key Revision Bullets</h4>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              <li className="flex items-start gap-2">
                <ChevronRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>Page tables map logical page numbers to physical frame numbers with O(1) time complexity.</span>
              </li>
              <li className="flex items-start gap-2">
                <ChevronRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>Page fault interrupts occur when a page is accessed that is not currently loaded in RAM.</span>
              </li>
            </ul>
          </div>
        </Card>
      )}
    </div>
  );
}
