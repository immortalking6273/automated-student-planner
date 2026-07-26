"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  FileText,
  UploadCloud,
  Trash2,
  Eye,
  Search,
  CheckCircle2,
  X,
  AlertCircle,
  Grid,
  List as ListIcon,
  ArrowUpDown,
  Filter,
  FileCode,
  Image as ImageIcon,
  HardDrive,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface DocumentItem {
  id: string;
  title: string;
  fileType: string;
  fileSize: number;
  status: string;
  pageCount?: number;
  createdAt: string;
  textSnippet?: string;
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<"date" | "size" | "name">("date");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedDoc, setSelectedDoc] = useState<DocumentItem | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchDocuments = async () => {
    try {
      const res = await fetch("/api/v1/documents?workspaceId=123e4567-e89b-12d3-a456-426614174000");
      if (res.ok) {
        const data = await res.json();
        setDocuments(data.documents || []);
      }
    } catch (err) {
      console.error("Failed to fetch documents", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const file = files[0];
    setUploading(true);
    setUploadProgress(25);
    setErrorMsg(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("workspaceId", "123e4567-e89b-12d3-a456-426614174000");

      setUploadProgress(60);

      const res = await fetch("/api/v1/documents/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }

      setUploadProgress(100);

      const newDoc: DocumentItem = {
        id: data.document.id,
        title: data.document.title,
        fileType: data.document.fileType || file.name.split(".").pop() || "pdf",
        fileSize: file.size,
        status: data.document.status || "READY",
        pageCount: data.pageCount || 1,
        createdAt: new Date().toISOString(),
        textSnippet: `Extracted parsed chunks (${data.chunkCount || 1} chunks stored). Ready for RAG chat.`,
      };

      setDocuments((prev) => [newDoc, ...prev]);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to upload document");
    } finally {
      setTimeout(() => {
        setUploading(false);
        setUploadProgress(0);
      }, 500);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/v1/documents/${id}`, { method: "DELETE" });
      setDocuments(documents.filter((d) => d.id !== id));
      if (selectedDoc?.id === id) setSelectedDoc(null);
    } catch (err) {
      console.error("Failed to delete document", err);
    }
  };

  const filteredDocs = documents
    .filter((d) => {
      const matchesSearch = d.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType =
        activeFilter === "ALL" ||
        (activeFilter === "PDF" && d.fileType === "pdf") ||
        (activeFilter === "DOC" && (d.fileType === "docx" || d.fileType === "doc")) ||
        (activeFilter === "TXT" && (d.fileType === "txt" || d.fileType === "md")) ||
        (activeFilter === "IMG" && ["jpg", "png", "webp"].includes(d.fileType));
      return matchesSearch && matchesType;
    })
    .sort((a, b) => {
      if (sortBy === "name") return a.title.localeCompare(b.title);
      if (sortBy === "size") return b.fileSize - a.fileSize;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-24 md:pb-8">
      {/* 1. Header with Controls */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2 font-display">
            <HardDrive className="w-6 h-6 text-violet-600 dark:text-violet-400" />
            Google Drive Style Document Storage
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Drag-and-drop course PDFs, DOCX notes, and slides for vectorized RAG AI query retrieval.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setViewMode("grid")}
              className={cn(
                "p-1.5 rounded-lg text-xs font-semibold transition-colors",
                viewMode === "grid"
                  ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
              )}
              title="Grid View"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={cn(
                "p-1.5 rounded-lg text-xs font-semibold transition-colors",
                viewMode === "list"
                  ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
              )}
              title="List View"
            >
              <ListIcon className="w-4 h-4" />
            </button>
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="date">Newest First</option>
              <option value="name">Name A-Z</option>
              <option value="size">Largest Size</option>
            </select>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search files..."
              className="pl-9 pr-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500 w-48 sm:w-64 shadow-xs"
            />
          </div>
        </div>
      </motion.div>

      {/* 2. Drag & Drop Upload Zone */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <Card
          variant="glass"
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragOver(false);
            handleFileUpload(e.dataTransfer.files);
          }}
          className={cn(
            "border-2 border-dashed transition-all p-8 text-center rounded-3xl",
            isDragOver
              ? "border-violet-500 bg-violet-50 dark:bg-violet-500/10 scale-[1.01]"
              : "border-slate-300 dark:border-slate-800 hover:border-violet-400"
          )}
        >
          <div className="flex flex-col items-center justify-center max-w-md mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center mb-4 border border-violet-200 dark:border-violet-500/20 shadow-xs">
              <UploadCloud className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 font-display">
              Drag and drop course documents here
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
              Supports PDF, DOCX, PPTX, TXT, Markdown, and Images (Max 50MB)
            </p>

            <label className="cursor-pointer">
              <Button size="md" className="gap-2 pointer-events-none bg-gradient-to-r from-violet-600 to-indigo-600 text-white border-0 shadow-lg shadow-violet-600/30" disabled={uploading}>
                <UploadCloud className="w-4 h-4" />
                {uploading ? "Uploading..." : "Browse Local Files"}
              </Button>
              <input
                type="file"
                onChange={(e) => handleFileUpload(e.target.files)}
                className="hidden"
                accept=".pdf,.docx,.pptx,.txt,.md,.jpg,.png,.webp"
              />
            </label>

            {errorMsg && (
              <div className="mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Upload Progress Indicator */}
            {uploading && (
              <div className="w-full mt-6 space-y-2">
                <div className="flex justify-between text-xs text-slate-700 dark:text-slate-300 font-medium">
                  <span>Extracting text & indexing vectors...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <Progress value={uploadProgress} indicatorClassName="bg-gradient-to-r from-violet-500 to-indigo-500" />
              </div>
            )}
          </div>
        </Card>
      </motion.div>

      {/* 3. Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        {[
          { label: "All Files", value: "ALL", icon: HardDrive },
          { label: "PDF Documents", value: "PDF", icon: FileText },
          { label: "Word & Docs", value: "DOC", icon: FileCode },
          { label: "Text & Markdown", value: "TXT", icon: FileText },
          { label: "Images & OCR", value: "IMG", icon: ImageIcon },
        ].map((filter) => {
          const Icon = filter.icon;
          return (
            <button
              key={filter.value}
              onClick={() => setActiveFilter(filter.value)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-full font-semibold shrink-0 transition-all border",
                activeFilter === filter.value
                  ? "bg-violet-600 text-white border-violet-600 shadow-xs"
                  : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{filter.label}</span>
            </button>
          );
        })}
      </div>

      {/* 4. Document Library Grid / List */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {loading ? (
            <>
              <Skeleton className="h-44 w-full rounded-3xl" />
              <Skeleton className="h-44 w-full rounded-3xl" />
              <Skeleton className="h-44 w-full rounded-3xl" />
            </>
          ) : filteredDocs.length > 0 ? (
            filteredDocs.map((doc) => (
              <motion.div key={doc.id} whileHover={{ y: -4 }}>
                <Card variant="default" className="hover:border-violet-500/40 transition-all group rounded-3xl shadow-xs">
                  <CardContent className="p-5 space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            "w-11 h-11 rounded-2xl flex items-center justify-center font-extrabold text-xs uppercase border shadow-xs",
                            doc.fileType === "pdf" && "bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-500/30",
                            doc.fileType === "docx" && "bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-500/30",
                            doc.fileType === "pptx" && "bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/30",
                            doc.fileType === "txt" && "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                          )}
                        >
                          {doc.fileType}
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 line-clamp-1 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                            {doc.title}
                          </h4>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {(doc.fileSize / (1024 * 1024)).toFixed(2)} MB • {doc.pageCount || 1} Pages
                          </p>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed bg-slate-50 dark:bg-slate-950/60 p-3 rounded-2xl border border-slate-200 dark:border-slate-800">
                      {doc.textSnippet || "Document parsed and chunked into vector storage."}
                    </p>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                      <Badge variant="emerald" className="text-[10px]">
                        <CheckCircle2 className="w-3 h-3" /> Indexed
                      </Badge>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setSelectedDoc(doc)}
                          className="p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="Preview Document"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(doc.id)}
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="Delete Document"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          ) : (
            <div className="md:col-span-3 p-12 text-center text-slate-500 text-xs bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
              No files found matching your search query.
            </div>
          )}
        </div>
      ) : (
        /* List View */
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden shadow-xs">
          {filteredDocs.map((doc) => (
            <div key={doc.id} className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-violet-600 dark:text-violet-400 shrink-0" />
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">{doc.title}</h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {doc.fileType.toUpperCase()} • {(doc.fileSize / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Badge variant="emerald" className="text-[10px]">
                  Indexed
                </Badge>
                <button
                  onClick={() => setSelectedDoc(doc)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(doc.id)}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 5. Document Preview Modal */}
      <AnimatePresence>
        {selectedDoc && (
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full flex flex-col max-h-[85vh] shadow-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 font-display">
                      {selectedDoc.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-mono">
                      {selectedDoc.fileType} • {selectedDoc.pageCount || 1} Pages
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedDoc(null)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-4 flex-1">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex justify-between items-center text-xs font-semibold text-violet-700 dark:text-violet-300">
                    <span>Parsed Extracted Text Snippet</span>
                    <Badge variant="violet" className="text-[10px]">
                      pgvector Indexed
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-800 dark:text-slate-300 leading-relaxed font-mono whitespace-pre-wrap pt-1">
                    {selectedDoc.textSnippet || "Extracted parsed content is indexed for RAG vector retrieval."}
                  </p>
                </div>
              </div>

              <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <Button variant="secondary" size="sm" onClick={() => setSelectedDoc(null)}>
                  Close Preview
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
