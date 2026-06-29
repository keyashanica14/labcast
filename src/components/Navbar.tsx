import React from "react";
import { ScreenShare, Settings } from "lucide-react";

interface NavbarProps {
  onOpenSettings?: () => void;
}

export function Navbar({ onOpenSettings }: NavbarProps) {
  return (
    <header className="border-b border-slate-800 bg-[#0F172A]/95 backdrop-blur-md sticky top-0 z-40 w-full" id="main-header">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
        {/* Brand Logo */}
        <div className="flex items-center gap-3" id="brand-logo">
          <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-indigo-600 text-white shadow-lg shadow-indigo-500/20">
            <ScreenShare className="w-4.5 h-4.5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">
            Lab<span className="text-indigo-400">Cast</span>
          </span>
        </div>

        {/* Technical indicators and Settings */}
        <div className="flex items-center gap-4" id="tech-controls">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400" id="tech-indicator">
            <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/20 uppercase tracking-wider">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live WebRTC
            </span>
          </div>

          {onOpenSettings && (
            <button
              onClick={onOpenSettings}
              className="p-2 bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white rounded-lg border border-slate-800 transition-all cursor-pointer flex items-center justify-center gap-1.5"
              title="Network & Firewall Settings"
              id="navbar-settings-btn"
            >
              <Settings className="w-4 h-4" />
              <span className="text-xs font-medium hidden sm:inline text-slate-300">Settings</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
