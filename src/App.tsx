import React, { useState, useEffect } from "react";
import { Navbar } from "./components/Navbar";
import { HomeView } from "./components/HomeView";
import { TeacherDashboard } from "./components/TeacherDashboard";
import { StudentDashboard } from "./components/StudentDashboard";
import { Toast } from "./components/Toast";
import { NetworkSettingsModal } from "./components/NetworkSettingsModal";
import { useLabCast } from "./hooks/useLabCast";
import { AnimatePresence } from "motion/react";

interface ToastState {
  message: string;
  type: "success" | "error" | "info";
}

export default function App() {
  const {
    view,
    roomCode,
    status,
    studentCount,
    isSharing,
    error,
    setError,
    iceServersJson,
    updateIceServers,
    videoRef,
    createRoom,
    startSharing,
    stopSharing,
    endSession,
    joinRoom,
    leaveRoom,
  } = useLabCast();

  const [toast, setToast] = useState<ToastState | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  // Trigger toast whenever an error is set in the core hook
  useEffect(() => {
    if (error) {
      setToast({ message: error, type: "error" });
    }
  }, [error]);

  const triggerToast = (message: string, type: "success" | "error" | "info" = "info") => {
    setToast({ message, type });
  };

  const handleCloseToast = () => {
    setToast(null);
    // Clear error state in hook too to prevent re-triggering
    if (error) {
      setError(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 flex flex-col font-sans selection:bg-indigo-600/30 selection:text-indigo-100 antialiased">
      {/* Toast Overlay */}
      <AnimatePresence>
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={handleCloseToast}
          />
        )}
      </AnimatePresence>

      {/* Main Navigation */}
      <Navbar onOpenSettings={() => setIsSettingsOpen(true)} />

      {/* Network & Firewall Settings Modal */}
      <NetworkSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        iceServersJson={iceServersJson}
        onSaveIceServers={updateIceServers}
        onShowToast={triggerToast}
      />

      {/* Views */}
      <main className="flex-1 flex flex-col justify-start py-6 sm:py-10">
        {view === "home" && (
          <HomeView
            onCreateRoom={createRoom}
            onJoinRoom={joinRoom}
            error={error}
            setError={setError}
            status={status}
          />
        )}

        {view === "teacher" && (
          <TeacherDashboard
            roomCode={roomCode}
            isSharing={isSharing}
            studentCount={studentCount}
            status={status}
            error={error}
            onStartSharing={startSharing}
            onStopSharing={stopSharing}
            onEndSession={endSession}
            onShowToast={triggerToast}
          />
        )}

        {view === "student" && (
          <StudentDashboard
            roomCode={roomCode}
            status={status}
            error={error}
            videoRef={videoRef}
            onLeaveRoom={leaveRoom}
          />
        )}
      </main>
    </div>
  );
}
