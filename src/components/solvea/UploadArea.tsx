"use client";

import React, { useRef, useState } from "react";
import { FileText, Image as ImageIcon, UploadCloud, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function UploadArea({
  kind,
  onFileSelected,
  file,
  onClear,
}: {
  kind: "image" | "pdf";
  onFileSelected: (file: File) => void;
  file: File | null;
  onClear: () => void;
}) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const accept = kind === "image" ? "image/*" : "application/pdf";
  const Icon = kind === "image" ? ImageIcon : FileText;

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) onFileSelected(f);
  }

  if (file) {
    return (
      <div className="flex items-center justify-between rounded-2xl border border-border bg-lilac-mist/40 px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-lg bg-accent-soft text-accent">
            <Icon className="size-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-ink">{file.name}</p>
            <p className="text-xs text-muted">{(file.size / 1024).toFixed(0)} KB</p>
          </div>
        </div>
        <button onClick={onClear} className="rounded-full p-1.5 text-muted hover:bg-card hover:text-danger">
          <X className="size-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors",
        dragOver ? "border-accent bg-accent-soft" : "border-border bg-lilac-mist/30 hover:bg-lilac-mist/50"
      )}
    >
      <span className="flex size-11 items-center justify-center rounded-xl bg-card text-accent shadow-sm">
        <UploadCloud className="size-5" />
      </span>
      <p className="text-sm font-semibold text-ink">
        Drag & drop {kind === "image" ? "an image" : "a PDF"} here, or click to browse
      </p>
      <p className="text-xs text-muted">
        {kind === "image" ? "Supports JPG, PNG, up to 10MB" : "Supports PDF, up to 20MB"}
      </p>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFileSelected(f);
        }}
      />
    </div>
  );
}
