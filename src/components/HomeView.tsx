import React, { useState } from "react";
import { Tv, ScreenShare, ArrowRight, Video } from "lucide-react";
import { motion } from "motion/react";

interface HomeViewProps {
  onCreateRoom: () => void;
  onJoinRoom: (code: string) => void;
  error: string | null;
  setError: (err: string | null) => void;
  status: string;
}

export function HomeView({ onCreateRoom, onJoinRoom, error, setError, status }: HomeViewProps) {
  const [inputCode, setInputCode] = useState("");

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uppercaseCode = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (uppercaseCode.length <= 6) {
      setInputCode(uppercaseCode);
    }
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputCode.length !== 6) {
      setError("Please enter a 6-character room code.");
      return;
    }
    onJoinRoom(inputCode);
  };

  const isConnecting = status === "connecting";

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center min-h-[80vh] px-4">
      {/* Brand Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-12"
        id="home-header"
      >
        <div className="inline-flex items-center justify-center p-3.5 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl mb-5 text-indigo-400 shadow-lg shadow-indigo-500/5">
          <ScreenShare className="w-10 h-10" />
        </div>
        <h1 className="text-5xl font-black tracking-tight text-white mb-3">
          Lab<span className="text-indigo-400">Cast</span>
        </h1>
        <p className="text-lg text-slate-400 max-w-md mx-auto">
          Instant classroom screen-sharing. No registration, no fuss.
          Broadcast your screen or watch live instantly.
        </p>
      </motion.div>

      {/* Main Grid Options */}
      <div className="grid md:grid-cols-2 gap-8 w-full max-w-3xl" id="home-options-grid">
        {/* Create Room Card (Teacher) */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex flex-col justify-between p-8 bg-slate-900/40 border border-slate-800 rounded-3xl backdrop-blur-sm hover:border-indigo-500/30 transition-all duration-300 shadow-xl group"
          id="teacher-card"
        >
          <div>
            <div className="w-12 h-12 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center justify-center text-indigo-400 mb-6 group-hover:bg-indigo-500/20 transition-colors">
              <Video className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Host a Session</h2>
            <p className="text-sm text-slate-400 leading-relaxed mb-6">
              Start sharing your screen with your classroom immediately. You'll receive a unique room code to share with students.
            </p>
          </div>
          <button
            onClick={onCreateRoom}
            disabled={isConnecting}
            className="w-full bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:bg-indigo-800 text-white font-semibold py-4 px-5 rounded-2xl transition-all duration-200 flex items-center justify-center gap-2.5 shadow-lg shadow-indigo-900/20 cursor-pointer"
            id="create-room-btn"
          >
            Create Room
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>

        {/* Join Room Card (Student) */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex flex-col justify-between p-8 bg-slate-900/40 border border-slate-800 rounded-3xl backdrop-blur-sm hover:border-indigo-500/30 transition-all duration-300 shadow-xl"
          id="student-card"
        >
          <div>
            <div className="w-12 h-12 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center justify-center text-indigo-400 mb-6">
              <Tv className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Join a Session</h2>
            <p className="text-sm text-slate-400 leading-relaxed mb-6">
              Enter the unique 6-character room code provided by your teacher to connect and watch their screen live.
            </p>
          </div>

          <form onSubmit={handleJoinSubmit} className="space-y-4" id="join-room-form">
            <div>
              <label htmlFor="room-code-input" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Room Code
              </label>
              <input
                id="room-code-input"
                type="text"
                placeholder="E.G. FH8K29"
                value={inputCode}
                onChange={handleInputChange}
                disabled={isConnecting}
                className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-2xl py-3.5 px-4 text-center font-mono text-xl tracking-widest text-white placeholder:text-slate-700 outline-none transition-all"
              />
            </div>
            <button
              type="submit"
              disabled={isConnecting || inputCode.length !== 6}
              className="w-full bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:bg-indigo-950 disabled:text-indigo-700 font-semibold py-4 px-5 rounded-2xl transition-all duration-200 flex items-center justify-center gap-2.5 shadow-lg shadow-indigo-900/10 cursor-pointer"
              id="join-room-btn"
            >
              {isConnecting ? (
                <div className="w-5 h-5 border-2 border-indigo-200 border-t-transparent rounded-full animate-spin" />
              ) : (
                "Join Room"
              )}
            </button>
          </form>
        </motion.div>
      </div>

      {/* Constraints Footer Notice */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="text-xs text-slate-600 mt-16 max-w-sm text-center font-mono"
      >
        LabCast is optimized for pure live screen broadcasting. No accounts, no data stored, peer-to-peer streaming via WebRTC.
      </motion.p>
    </div>
  );
}
