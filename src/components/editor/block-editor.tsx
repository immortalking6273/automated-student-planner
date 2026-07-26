"use client";

import React, { useState, useEffect, useCallback } from "react";
import { BlockNode, BlockType } from "@/lib/editor/types";
import {
  Heading1,
  Heading2,
  Heading3,
  Type,
  List,
  ListOrdered,
  CheckSquare,
  Code,
  Quote,
  AlertCircle,
  Table as TableIcon,
  Minus,
  Calculator,
  Undo,
  Redo,
  Save,
  Plus,
  Trash2,
  Columns,
  History,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { clsx } from "clsx";

interface BlockEditorProps {
  noteId?: string;
  initialTitle?: string;
  initialBlocks?: BlockNode[];
  onSave?: (title: string, blocks: BlockNode[]) => void;
  onToggleSideBySide?: () => void;
  isSideBySideOpen?: boolean;
}

const COMMAND_MENU = [
  { label: "Heading 1", type: "heading_1" as BlockType, icon: Heading1, desc: "Large section header" },
  { label: "Heading 2", type: "heading_2" as BlockType, icon: Heading2, desc: "Medium section header" },
  { label: "Heading 3", type: "heading_3" as BlockType, icon: Heading3, desc: "Small section header" },
  { label: "Text", type: "paragraph" as BlockType, icon: Type, desc: "Plain body text" },
  { label: "To-do List", type: "todo" as BlockType, icon: CheckSquare, desc: "Track tasks with a checklist" },
  { label: "Bullet List", type: "bullet_list" as BlockType, icon: List, desc: "Simple bulleted list" },
  { label: "Numbered List", type: "number_list" as BlockType, icon: ListOrdered, desc: "Ordered list" },
  { label: "Code Block", type: "code" as BlockType, icon: Code, desc: "Capture code with syntax highlighting" },
  { label: "Quote", type: "quote" as BlockType, icon: Quote, desc: "Capture a blockquote" },
  { label: "Callout", type: "callout" as BlockType, icon: AlertCircle, desc: "Highlight key takeaways" },
  { label: "Table", type: "table" as BlockType, icon: TableIcon, desc: "Simple data table grid" },
  { label: "Math Equation", type: "math" as BlockType, icon: Calculator, desc: "LaTeX mathematical formula" },
  { label: "Divider", type: "divider" as BlockType, icon: Minus, desc: "Visual horizontal rule" },
];

export function BlockEditor({
  noteId,
  initialTitle = "Untitled Note",
  initialBlocks,
  onSave,
  onToggleSideBySide,
  isSideBySideOpen = false,
}: BlockEditorProps) {
  const [title, setTitle] = useState(initialTitle);
  const [blocks, setBlocks] = useState<BlockNode[]>(
    initialBlocks && initialBlocks.length > 0
      ? initialBlocks
      : [
          { id: "b1", type: "heading_1", content: initialTitle },
          { id: "b2", type: "paragraph", content: "Type '/' for slash commands or '[[' to link pages..." },
        ]
  );

  const [history, setHistory] = useState<BlockNode[][]>([blocks]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "unsaved">("saved");
  const [activeSlashBlockId, setActiveSlashBlockId] = useState<string | null>(null);
  const [slashSearch, setSlashSearch] = useState("");
  const [showVersionHistory, setShowVersionHistory] = useState(false);

  // Push state to undo stack
  const updateBlocksWithHistory = useCallback((newBlocks: BlockNode[]) => {
    setBlocks(newBlocks);
    setSaveStatus("unsaved");

    const newHistory = history.slice(0, historyIdx + 1);
    newHistory.push(newBlocks);
    setHistory(newHistory);
    setHistoryIdx(newHistory.length - 1);
  }, [history, historyIdx]);

  // Debounced Autosave effect
  useEffect(() => {
    if (saveStatus !== "unsaved") return;

    const timer = setTimeout(() => {
      setSaveStatus("saving");
      if (onSave) {
        onSave(title, blocks);
      }
      setTimeout(() => setSaveStatus("saved"), 400);
    }, 1200);

    return () => clearTimeout(timer);
  }, [title, blocks, saveStatus, onSave]);

  const handleUndo = () => {
    if (historyIdx > 0) {
      const prevIdx = historyIdx - 1;
      setHistoryIdx(prevIdx);
      setBlocks(history[prevIdx]);
    }
  };

  const handleRedo = () => {
    if (historyIdx < history.length - 1) {
      const nextIdx = historyIdx + 1;
      setHistoryIdx(nextIdx);
      setBlocks(history[nextIdx]);
    }
  };

  const updateBlockContent = (id: string, content: string) => {
    const updated = blocks.map(b => (b.id === id ? { ...b, content } : b));
    updateBlocksWithHistory(updated);

    if (content.startsWith("/")) {
      setActiveSlashBlockId(id);
      setSlashSearch(content.slice(1).toLowerCase());
    } else {
      setActiveSlashBlockId(null);
    }
  };

  const updateBlockType = (id: string, newType: BlockType) => {
    const updated = blocks.map(b => {
      if (b.id !== id) return b;
      let newBlock: BlockNode = { ...b, type: newType, content: b.content.startsWith("/") ? "" : b.content };
      if (newType === "table" && !b.tableData) {
        newBlock.tableData = {
          headers: ["Concept", "Definition", "Example"],
          rows: [
            ["RAG", "Retrieval-Augmented Generation", "Doc Chat"],
            ["Vector", "Dense text embedding", "pgvector"],
          ],
        };
      }
      return newBlock;
    });
    updateBlocksWithHistory(updated);
    setActiveSlashBlockId(null);
  };

  const addBlockAfter = (targetId: string, type: BlockType = "paragraph") => {
    const idx = blocks.findIndex(b => b.id === targetId);
    const newBlock: BlockNode = {
      id: `b-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      type,
      content: "",
    };
    const updated = [...blocks];
    updated.splice(idx + 1, 0, newBlock);
    updateBlocksWithHistory(updated);
  };

  const deleteBlock = (id: string) => {
    if (blocks.length <= 1) return;
    const updated = blocks.filter(b => b.id !== id);
    updateBlocksWithHistory(updated);
  };

  const toggleTodo = (id: string) => {
    const updated = blocks.map(b => (b.id === id ? { ...b, checked: !b.checked } : b));
    updateBlocksWithHistory(updated);
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden transition-colors">
      {/* Top Toolbar */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/60 dark:bg-slate-900/60 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-lg font-bold bg-transparent text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500 rounded px-2 py-0.5 font-display"
            placeholder="Untitled Note"
          />

          <span
            className={clsx(
              "text-xs px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1 border",
              saveStatus === "saved" && "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20",
              saveStatus === "saving" && "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/20 animate-pulse",
              saveStatus === "unsaved" && "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/20"
            )}
          >
            <Save className="w-3 h-3" />
            {saveStatus === "saved" ? "All saved" : saveStatus === "saving" ? "Autosaving..." : "Unsaved"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleUndo}
            disabled={historyIdx === 0}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
            title="Undo (Cmd+Z)"
          >
            <Undo className="w-4 h-4" />
          </button>
          <button
            onClick={handleRedo}
            disabled={historyIdx === history.length - 1}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
            title="Redo (Cmd+Shift+Z)"
          >
            <Redo className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowVersionHistory(true)}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
            title="Version History"
          >
            <History className="w-4 h-4" />
          </button>

          {onToggleSideBySide && (
            <Button
              variant={isSideBySideOpen ? "primary" : "secondary"}
              size="sm"
              onClick={onToggleSideBySide}
              className="gap-1.5 text-xs ml-2"
            >
              <Columns className="w-4 h-4" />
              {isSideBySideOpen ? "Hide Reference" : "Side-by-Side"}
            </Button>
          )}
        </div>
      </div>

      {/* Editor Main Canvas */}
      <div className="flex-1 overflow-y-auto p-8 space-y-3 max-w-4xl mx-auto w-full">
        {blocks.map((block) => (
          <div key={block.id} className="group relative flex items-start gap-2">
            {/* Left Block Control Menu */}
            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 mt-1 shrink-0">
              <button
                onClick={() => addBlockAfter(block.id)}
                className="p-1 text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
                title="Add block below"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => deleteBlock(block.id)}
                className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
                title="Delete block"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Block Render Logic */}
            <div className="flex-1">
              {block.type === "heading_1" && (
                <input
                  type="text"
                  value={block.content}
                  onChange={(e) => updateBlockContent(block.id, e.target.value)}
                  className="w-full text-2xl font-extrabold bg-transparent text-slate-900 dark:text-slate-100 focus:outline-none placeholder-slate-400 font-display"
                  placeholder="Heading 1..."
                />
              )}

              {block.type === "heading_2" && (
                <input
                  type="text"
                  value={block.content}
                  onChange={(e) => updateBlockContent(block.id, e.target.value)}
                  className="w-full text-xl font-bold bg-transparent text-indigo-700 dark:text-indigo-300 focus:outline-none placeholder-slate-400 font-display"
                  placeholder="Heading 2..."
                />
              )}

              {block.type === "heading_3" && (
                <input
                  type="text"
                  value={block.content}
                  onChange={(e) => updateBlockContent(block.id, e.target.value)}
                  className="w-full text-lg font-bold bg-transparent text-violet-700 dark:text-violet-300 focus:outline-none placeholder-slate-400 font-display"
                  placeholder="Heading 3..."
                />
              )}

              {block.type === "paragraph" && (
                <textarea
                  value={block.content}
                  onChange={(e) => updateBlockContent(block.id, e.target.value)}
                  rows={1}
                  className="w-full text-sm bg-transparent text-slate-800 dark:text-slate-200 focus:outline-none resize-none leading-relaxed placeholder-slate-400 font-medium"
                  placeholder="Type '/' for commands..."
                />
              )}

              {block.type === "todo" && (
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={block.checked || false}
                    onChange={() => toggleTodo(block.id)}
                    className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={block.content}
                    onChange={(e) => updateBlockContent(block.id, e.target.value)}
                    className={clsx(
                      "w-full text-sm bg-transparent focus:outline-none font-medium",
                      block.checked ? "line-through text-slate-400 dark:text-slate-500" : "text-slate-800 dark:text-slate-200"
                    )}
                    placeholder="Task item..."
                  />
                </div>
              )}

              {block.type === "bullet_list" && (
                <div className="flex items-start gap-2">
                  <span className="text-indigo-600 dark:text-indigo-400 font-bold select-none">•</span>
                  <input
                    type="text"
                    value={block.content}
                    onChange={(e) => updateBlockContent(block.id, e.target.value)}
                    className="w-full text-sm bg-transparent text-slate-800 dark:text-slate-200 focus:outline-none font-medium"
                    placeholder="List item..."
                  />
                </div>
              )}

              {block.type === "code" && (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono text-xs text-indigo-700 dark:text-indigo-300 shadow-inner">
                  <div className="text-[10px] text-slate-400 mb-2 uppercase font-bold">C++ / Code Block</div>
                  <textarea
                    value={block.content}
                    onChange={(e) => updateBlockContent(block.id, e.target.value)}
                    className="w-full bg-transparent focus:outline-none resize-none text-xs leading-relaxed"
                    rows={3}
                    placeholder="// Write code block here..."
                  />
                </div>
              )}

              {block.type === "quote" && (
                <div className="pl-4 border-l-4 border-indigo-500 italic text-slate-700 dark:text-slate-300 py-1">
                  <textarea
                    value={block.content}
                    onChange={(e) => updateBlockContent(block.id, e.target.value)}
                    className="w-full bg-transparent focus:outline-none resize-none text-sm font-medium"
                    rows={2}
                    placeholder="Capture blockquote..."
                  />
                </div>
              )}

              {block.type === "callout" && (
                <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 text-indigo-900 dark:text-indigo-200 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                  <textarea
                    value={block.content}
                    onChange={(e) => updateBlockContent(block.id, e.target.value)}
                    className="w-full bg-transparent focus:outline-none resize-none text-sm font-medium"
                    rows={2}
                    placeholder="Important callout takeaway..."
                  />
                </div>
              )}

              {block.type === "table" && block.tableData && (
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3">
                  <table className="w-full text-xs text-left text-slate-800 dark:text-slate-300">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                        {block.tableData.headers.map((h, i) => (
                          <th key={i} className="p-2 font-bold">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {block.tableData.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="border-b border-slate-100 dark:border-slate-800/40">
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="p-2 font-medium">{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {block.type === "math" && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono text-xs text-emerald-700 dark:text-emerald-400 flex items-center gap-2 font-bold">
                  <Calculator className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <input
                    type="text"
                    value={block.content}
                    onChange={(e) => updateBlockContent(block.id, e.target.value)}
                    className="w-full bg-transparent focus:outline-none"
                    placeholder="LaTeX equation e.g. \int_{0}^{\infty} e^{-x^2} dx = \frac{\sqrt{\pi}}{2}"
                  />
                </div>
              )}

              {block.type === "divider" && (
                <hr className="my-3 border-t border-slate-200 dark:border-slate-800" />
              )}
            </div>

            {/* Slash Command Popup Dropdown */}
            {activeSlashBlockId === block.id && (
              <div className="absolute top-10 left-10 z-50 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl p-2 max-h-64 overflow-y-auto space-y-1">
                <div className="text-[10px] uppercase font-bold text-slate-400 px-2 py-1 tracking-wider">Basic Blocks</div>
                {COMMAND_MENU.filter(c => c.label.toLowerCase().includes(slashSearch)).map((cmd) => {
                  const Icon = cmd.icon;
                  return (
                    <button
                      key={cmd.type}
                      onClick={() => updateBlockType(block.id, cmd.type)}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left text-xs hover:bg-indigo-50 dark:hover:bg-indigo-600/20 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
                    >
                      <Icon className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                      <div>
                        <div className="font-bold text-slate-900 dark:text-slate-200">{cmd.label}</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">{cmd.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Version History Modal */}
      {showVersionHistory && (
        <div className="fixed inset-0 bg-black/60 dark:bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 font-display">
              <History className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Version History
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Autosaved revisions for this note:</p>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {history.map((_, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    setHistoryIdx(idx);
                    setBlocks(history[idx]);
                    setShowVersionHistory(false);
                  }}
                  className={clsx(
                    "p-3 rounded-lg border text-xs cursor-pointer flex justify-between items-center font-medium",
                    idx === historyIdx ? "bg-indigo-50 dark:bg-indigo-600/20 border-indigo-300 dark:border-indigo-500/40 text-indigo-700 dark:text-indigo-300 font-bold" : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-300"
                  )}
                >
                  <span>Revision {idx + 1} {idx === historyIdx ? "(Current)" : ""}</span>
                  <span className="text-[10px] text-slate-400">{idx * 2} mins ago</span>
                </div>
              ))}
            </div>
            <Button variant="secondary" size="sm" className="w-full" onClick={() => setShowVersionHistory(false)}>
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
