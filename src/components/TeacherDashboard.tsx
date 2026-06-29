import React, { useState, useEffect } from "react";
import { Copy, Check, ScreenShare, Square, Users, LogOut, Radio, HelpCircle, Network } from "lucide-react";
import { motion } from "motion/react";

interface TeacherDashboardProps {
  roomCode: string;
  isSharing: boolean;
  studentCount: number;
  status: string;
  error: string | null;
  onStartSharing: () => void;
  onStopSharing: () => void;
  onEndSession: () => void;
  onShowToast: (message: string, type: "success" | "error" | "info") => void;
}

export function TeacherDashboard({
  roomCode,
  isSharing,
  studentCount,
  status,
  error,
  onStartSharing,
  onStopSharing,
  onEndSession,
  onShowToast,
}: TeacherDashboardProps) {
  const [copied, setCopied] = useState(false);
  const [uptime, setUptime] = useState("00:00:00");

  useEffect(() => {
    let seconds = 0;
    const interval = setInterval(() => {
      seconds++;
      const hrs = Math.floor(seconds / 3600).toString().padStart(2, "0");
      const mins = Math.floor((seconds % 3600) / 60).toString().padStart(2, "0");
      const secs = (seconds % 60).toString().padStart(2, "0");
      setUptime(`${hrs}:${mins}:${secs}`);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const copyCodeToClipboard = () => {
    navigator.clipboard.writeText(roomCode);
    setCopied(true);
    onShowToast("Room code copied to clipboard!", "success");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-6 py-8" id="teacher-dashboard">
      {/* Upper Area: Navigation & Status */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-800">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-indigo-400 mb-1 block">
            SESSION ACTIVE
          </span>
          <h1 className="text-3xl font-extrabold text-white">Teacher Dashboard</h1>
        </div>
        <button
          onClick={onEndSession}
          className="flex items-center gap-2 px-4 py-2 bg-rose-600/10 hover:bg-rose-600/20 active:bg-rose-600/30 border border-rose-500/20 text-rose-400 rounded-xl transition-all cursor-pointer text-sm font-medium"
          id="end-session-btn"
        >
          <LogOut className="w-4 h-4" />
          End Session
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Left Column: Room Code and Info */}
        <div className="md:col-span-1 space-y-6">
          {/* Room Code Card */}
          <div className="p-6 bg-slate-900/50 border border-slate-800 rounded-2xl backdrop-blur-sm shadow-md">
            <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Share Room Code
            </span>
            <div className="flex items-center justify-between gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
              <span className="font-mono text-3xl font-extrabold tracking-wider text-indigo-400">
                {roomCode}
              </span>
              <button
                onClick={copyCodeToClipboard}
                className="p-2.5 bg-[#0F172A] hover:bg-slate-850 active:bg-slate-800 rounded-lg text-slate-300 transition-colors cursor-pointer border border-slate-800"
                aria-label="Copy code"
              >
                {copied ? <Check className="w-5 h-5 text-emerald-400" /> : <Copy className="w-5 h-5" />}
              </button>
            </div>
            <p className="text-xs text-slate-500 mt-3 leading-relaxed">
              Students should visit LabCast and enter this 6-character room code to join.
            </p>
          </div>

          {/* Connected Students Card */}
          <div className="p-6 bg-slate-900/50 border border-slate-800 rounded-2xl backdrop-blur-sm shadow-md">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Audience Status
              </span>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[10px] font-bold text-indigo-400">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                LIVE
              </div>
            </div>
            <div className="flex items-baseline gap-2.5">
              <span className="text-5xl font-black tracking-tight text-white">{studentCount}</span>
              <span className="text-slate-400 font-medium text-sm">Students watching</span>
            </div>
            <div className="flex items-center gap-2 mt-4 text-xs text-slate-500">
              <Users className="w-4 h-4 text-slate-400" />
              {studentCount === 0 ? "Waiting for students to join..." : "Students connected successfully."}
            </div>
          </div>

          {/* Elegant Dark Network Health Panel (From Design HTML Aside) */}
          <div className="p-6 bg-slate-900/50 border border-slate-800 rounded-2xl backdrop-blur-sm shadow-md space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500">Network Health</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Latency</span>
                <span className="text-sm font-mono text-emerald-400">{isSharing ? "24ms" : "--"}</span>
              </div>
              <div className="w-full bg-slate-950 rounded-full h-1.5">
                <div className={`h-1.5 rounded-full transition-all duration-500 ${isSharing ? "bg-emerald-500 w-[92%]" : "bg-slate-800 w-0"}`}></div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Uptime</span>
                <span className="text-sm font-mono text-slate-300">{uptime}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">STUN</span>
                <span className="text-xs px-1.5 py-0.5 rounded bg-slate-950 text-indigo-400 font-mono border border-slate-800">
                  google.l
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Screen Sharing Capture State */}
        <div className="md:col-span-2 space-y-6">
          {/* Main Control Card */}
          <div className="p-8 bg-slate-900/50 border border-slate-800 rounded-2xl backdrop-blur-sm shadow-lg flex flex-col justify-between min-h-[340px]">
            {/* Header state */}
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${isSharing ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-slate-950 text-slate-400 border border-slate-800"}`}>
                    <Radio className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-lg">Broadcast Control</h3>
                    <p className="text-xs text-slate-500 font-mono">
                      Status: {isSharing ? "Broadcasting Screen" : "Idle / Waiting"}
                    </p>
                  </div>
                </div>

                {isSharing && (
                  <div className="flex items-center gap-2 px-3 py-1 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs font-bold text-rose-400 animate-pulse">
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                    BROADCAST ACTIVE
                  </div>
                )}
              </div>

              {/* Central Information */}
              {!isSharing ? (
                <div className="py-6 text-center max-w-sm mx-auto" id="idle-sharing-state">
                  <ScreenShare className="w-12 h-12 text-slate-700 mx-auto mb-4" />
                  <h4 className="font-bold text-slate-300 mb-1">Ready to share your screen?</h4>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    Click the button below to select a screen, browser tab, or window. Students will automatically receive the feed in real-time.
                  </p>
                </div>
              ) : (
                <div className="py-6 text-center max-w-sm mx-auto animate-fade-in" id="active-sharing-state">
                  <div className="w-20 h-20 bg-slate-950 border border-slate-800 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl ring-4 ring-indigo-500/10 relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent rounded-full" />
                    <Radio className="w-10 h-10 text-indigo-500 animate-pulse" />
                  </div>
                  <h4 className="font-bold text-white text-xl mb-1">You are sharing your screen</h4>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    Your browser is currently transmitting your screen display to {studentCount} {studentCount === 1 ? "student" : "students"} in this room.
                  </p>
                </div>
              )}
            </div>

            {/* Action triggers */}
            <div className="pt-6 border-t border-slate-800 mt-6">
              {!isSharing ? (
                <button
                  onClick={onStartSharing}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold py-4 px-5 rounded-xl transition-all flex items-center justify-center gap-2.5 shadow-lg shadow-indigo-500/20 cursor-pointer"
                  id="start-sharing-btn"
                >
                  <ScreenShare className="w-5 h-5" />
                  Start Sharing Screen
                </button>
              ) : (
                <button
                  onClick={onStopSharing}
                  className="w-full bg-slate-950 hover:bg-slate-900 active:bg-slate-850 text-rose-500 border border-rose-500/20 font-semibold py-4 px-5 rounded-xl transition-all flex items-center justify-center gap-2.5 cursor-pointer"
                  id="stop-sharing-btn"
                >
                  <Square className="w-4 h-4 fill-rose-500" />
                  Stop Screen Sharing
                </button>
              )}
            </div>
          </div>

          {/* Quick FAQ info panel */}
          <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl flex gap-3 text-slate-500">
            <HelpCircle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1.5 leading-relaxed">
              <span className="font-bold text-slate-400 block">Pro Tips for Screen Sharing:</span>
              <p>1. When selecting display capture, choose "Entire Screen" for whiteboard / multi-window use cases, or a single "Window" or "Chrome Tab" to maintain specific privacy boundary.</p>
              <p>2. Keep this tab open. If you close this session, the room code expires and student viewers will automatically be disconnected.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
