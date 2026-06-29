import React, { useRef, useState, useEffect } from "react";
import { LogOut, Radio, Maximize2, Tv, ShieldAlert, WifiOff, Loader2 } from "lucide-react";
import { motion } from "motion/react";

interface StudentDashboardProps {
  roomCode: string;
  status: string;
  error: string | null;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  onLeaveRoom: () => void;
}

export function StudentDashboard({
  roomCode,
  status,
  error,
  videoRef,
  onLeaveRoom,
}: StudentDashboardProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hasActiveStream, setHasActiveStream] = useState(false);

  // Monitor the video srcObject to determine if stream is actually rendering
  useEffect(() => {
    const checkStream = setInterval(() => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        if (stream.active && stream.getVideoTracks().length > 0) {
          setHasActiveStream(true);
        } else {
          setHasActiveStream(false);
        }
      } else {
        setHasActiveStream(false);
      }
    }, 1000);

    return () => clearInterval(checkStream);
  }, [videoRef]);

  const handleFullscreen = () => {
    if (!containerRef.current) return;

    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => {
        setIsFullscreen(true);
      }).catch((err) => {
        console.error("Fullscreen request failed", err);
      });
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  // Compute states
  const isDisconnected = status === "disconnected";
  const isConnecting = status === "connecting" && !hasActiveStream;
  const isLive = status === "connected" && hasActiveStream;

  return (
    <div className="w-full max-w-5xl mx-auto px-6 py-6" id="student-dashboard">
      {/* Header Info Banner */}
      <div className="flex flex-row items-center justify-between border-b border-slate-800 pb-5 mb-6 gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-[#0F172A] border border-slate-800 py-1.5 px-3.5 rounded-xl font-mono text-lg font-bold text-indigo-400">
            ROOM: {roomCode}
          </div>
          
          {/* Real-time Status Badge */}
          {isLive ? (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-bold text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              LIVE
            </div>
          ) : isConnecting ? (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-bold text-indigo-400">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              WAITING FOR STREAM
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-xs font-bold text-rose-400">
              <WifiOff className="w-3.5 h-3.5" />
              DISCONNECTED
            </div>
          )}
        </div>

        <button
          onClick={onLeaveRoom}
          className="flex items-center gap-2 px-3.5 py-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-400 hover:text-white rounded-xl transition-all cursor-pointer text-sm font-medium"
          id="leave-session-btn"
        >
          <LogOut className="w-4 h-4" />
          Leave Session
        </button>
      </div>

      {/* Main Viewing Theater stage */}
      <div
        ref={containerRef}
        className="relative w-full aspect-video bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex items-center justify-center group shadow-inner"
        id="video-theater-container"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent pointer-events-none"></div>

        {/* Actual Video Playback element */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          className={`w-full h-full object-contain ${isLive ? "block" : "hidden"}`}
          id="screen-sharing-video"
          // Crucial for React iframe and sandbox behavior
          referrerPolicy="no-referrer"
        />

        {/* State Overlay: 1. Waiting / Connecting State */}
        {isConnecting && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-slate-950/90 z-10" id="state-waiting-stream">
            {/* Pulsing Radar Ring animation */}
            <div className="relative flex items-center justify-center mb-6">
              <div className="absolute w-20 h-20 bg-indigo-500/10 border border-indigo-500/20 rounded-full animate-ping duration-1000" />
              <div className="absolute w-14 h-14 bg-indigo-500/15 border border-indigo-500/30 rounded-full animate-ping duration-1500" />
              <div className="relative w-10 h-10 bg-indigo-600/20 border border-indigo-500/30 rounded-full flex items-center justify-center text-indigo-400">
                <Radio className="w-5 h-5 animate-pulse" />
              </div>
            </div>
            
            <h3 className="text-xl font-bold text-white mb-2">Connecting to Classroom</h3>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Successfully joined the room. Waiting for the teacher to start sharing their screen.
            </p>
          </div>
        )}

        {/* State Overlay: 2. Disconnected / Teacher Left State */}
        {isDisconnected && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-slate-950/95 z-20" id="state-disconnected">
            <div className="w-12 h-12 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center justify-center text-rose-400 mb-5">
              <WifiOff className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Session Ended</h3>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed mb-6">
              {error || "The teacher disconnected. The screen sharing room has been automatically closed."}
            </p>
            <button
              onClick={onLeaveRoom}
              className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-semibold rounded-xl transition-all shadow-md shadow-rose-900/10 cursor-pointer text-sm"
            >
              Return Home
            </button>
          </div>
        )}

        {/* State Overlay: 3. General Error State */}
        {status === "error" && !isDisconnected && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-slate-950/95 z-20" id="state-error">
            <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-center text-amber-400 mb-5">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Connection Error</h3>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed mb-6">
              {error || "A WebRTC networking error occurred while initializing the screen share connection."}
            </p>
            <button
              onClick={onLeaveRoom}
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl transition-all cursor-pointer text-sm"
            >
              Return Home
            </button>
          </div>
        )}

        {/* Video Hover Controls Overlay (Full-screen button) */}
        {isLive && (
          <div className="absolute bottom-4 right-4 z-30 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-300">
            <button
              onClick={handleFullscreen}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900/90 backdrop-blur border border-slate-800 rounded-xl text-xs text-white font-medium shadow-lg cursor-pointer"
              title="Toggle fullscreen"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              {isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            </button>
          </div>
        )}
      </div>

      {/* Classroom notes / notice */}
      {isLive && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 p-4 bg-slate-900/50 border border-slate-800 rounded-2xl flex items-center gap-3.5"
        >
          <div className="w-9 h-9 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center justify-center text-indigo-400">
            <Tv className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-bold text-white block">Watching Live Presentation</span>
            <p className="text-xs text-slate-400">
              The broadcast has been fully synchronized. For optimal viewing, click the Fullscreen trigger in the bottom right corner of the stream window.
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
