"use client";

import { useEffect } from "react";
import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global Error boundary caught exception:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 text-center">
      <div className="space-y-4 max-w-md">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-rose-600/20 text-rose-400 border border-rose-500/30 mb-2">
          <AlertCircle className="w-10 h-10" />
        </div>
        <h2 className="text-xl font-bold text-white">Unexpected Application Exception</h2>
        <p className="text-xs text-slate-400 leading-relaxed">
          {error.message || "An unexpected error occurred while loading this view."}
        </p>

        <div className="pt-4 flex justify-center gap-3">
          <Button variant="primary" size="md" className="gap-2" onClick={() => reset()}>
            <RotateCcw className="w-4 h-4" />
            Try Again
          </Button>
        </div>
      </div>
    </div>
  );
}
