"use client";

import { useState } from "react";
import { AVAILABLE_MODELS, type AIModel } from "@/domain/constants/models";

interface ModelSelectorProps {
  value: string;
  onChange: (modelId: string) => void;
}

export default function ModelSelector({ value, onChange }: ModelSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selected = AVAILABLE_MODELS.find((m) => m.id === value) || AVAILABLE_MODELS[0];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-cyber-card border border-cyber-border text-xs font-mono text-zinc-400 hover:text-zinc-200 hover:border-cyber-purple/30 transition-colors"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
          <path d="M10 3.75a2 2 0 10-4 0 2 2 0 004 0zM17.25 4.5a.75.75 0 000-1.5h-5.5a.75.75 0 000 1.5h5.5zM5 3.75a.75.75 0 01-.75.75h-1.5a.75.75 0 010-1.5h1.5A.75.75 0 015 3.75zM10 10a2 2 0 10-4 0 2 2 0 004 0zm7.25.75a.75.75 0 000-1.5h-5.5a.75.75 0 000 1.5h5.5zM5 10a.75.75 0 01-.75.75h-1.5a.75.75 0 010-1.5h1.5A.75.75 0 015 10zm-3.25 4.25a.75.75 0 000-1.5h1.5a.75.75 0 000 1.5h-1.5zM10 16.25a2 2 0 10-4 0 2 2 0 004 0zm7.25-.75a.75.75 0 000-1.5h-5.5a.75.75 0 000 1.5h5.5z" />
        </svg>
        <span className="truncate max-w-[120px]">{selected.name}</span>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={`w-3 h-3 transition-transform ${isOpen ? "rotate-180" : ""}`}>
          <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
        </svg>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute top-full left-0 mt-1 z-50 w-64 bg-cyber-card border border-cyber-border rounded-xl shadow-2xl overflow-hidden">
            {AVAILABLE_MODELS.map((model) => (
              <button
                key={model.id}
                onClick={() => {
                  onChange(model.id);
                  setIsOpen(false);
                }}
                className={`w-full px-4 py-3 text-left hover:bg-cyber-bg/50 transition-colors ${
                  model.id === value ? "bg-cyber-purple/10" : ""
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-mono text-zinc-200">{model.name}</span>
                  {model.id === value && (
                    <span className="text-xs text-cyber-purple">当前</span>
                  )}
                </div>
                <p className="text-xs text-zinc-500 mt-1">{model.description}</p>
                <p className="text-xs text-zinc-600 mt-0.5">{model.provider}</p>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
