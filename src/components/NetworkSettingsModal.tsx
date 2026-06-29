import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, ShieldAlert, Check, RefreshCw, Copy, Network } from "lucide-react";

interface NetworkSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  iceServersJson: string;
  onSaveIceServers: (json: string) => boolean;
  onShowToast: (message: string, type: "success" | "error" | "info") => void;
}

export function NetworkSettingsModal({
  isOpen,
  onClose,
  iceServersJson,
  onSaveIceServers,
  onShowToast,
}: NetworkSettingsModalProps) {
  const [jsonInput, setJsonInput] = useState(iceServersJson);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const handleSave = () => {
    try {
      onSaveIceServers(jsonInput);
      setValidationError(null);
      onShowToast("Network configuration saved successfully", "success");
      onClose();
    } catch (e: any) {
      setValidationError(e.message || "Invalid JSON array of RTCIceServers");
      onShowToast("Failed to save network configuration", "error");
    }
  };

  const handleReset = () => {
    const defaultJson = JSON.stringify([{ urls: "stun:stun.l.google.com:19302" }], null, 2);
    setJsonInput(defaultJson);
    setValidationError(null);
    try {
      onSaveIceServers(defaultJson);
      onShowToast("Network settings reset to Google public STUN", "info");
    } catch (e) {
      // should not happen for default
    }
  };

  const copyToClipboard = (text: string, sectionId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(sectionId);
    onShowToast(`Copied ${sectionId} guide to clipboard`, "success");
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const adminGuideText = `========================================================
LABCAST - CLASSROOM SCREEN-SHARING FIREWALL GUIDE
========================================================

For college network admins to whitelist and optimize LabCast WebRTC screen-sharing traffic:

1. SIGNALING CONNECTION (Socket.io)
   - Protocol: TCP (HTTPS)
   - Ports: 80, 443
   - Domain: Current deployment URL

2. STUN / ICE CONNECTIVITY
   - Protocol: UDP (Outbound)
   - Ports: 19302, 3478
   - Standard Whitelist: stun.l.google.com, stun1.l.google.com

3. PEER-TO-PEER INTER-SUBNET TRAFFIC
   - Protocol: UDP (Dynamic / Ephemeral)
   - Ports: 1024 - 65535 (Standard WebRTC ranges)
   - Action: Allow peer-to-peer UDP traffic between devices on the classroom VLANs / subnets.`;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="relative w-full max-w-2xl bg-[#0F172A] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] z-10"
            id="network-settings-modal"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-[#0F172A]">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg border border-indigo-500/20">
                  <Network className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg leading-tight">Network & Firewall Settings</h3>
                  <p className="text-xs text-slate-400">Configure STUN/TURN servers & access firewall guidelines</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm leading-relaxed">
              
              {/* College Admin Guide Card */}
              <div className="p-5 bg-slate-950 border border-slate-800 rounded-xl space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex gap-2.5 items-center">
                    <ShieldAlert className="w-5 h-5 text-indigo-400 shrink-0" />
                    <span className="font-bold text-white tracking-tight">College IT Admin Firewall Guide</span>
                  </div>
                  <button
                    onClick={() => copyToClipboard(adminGuideText, "Firewall Whitelist Guide")}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 text-xs font-semibold border border-indigo-500/20 transition-all cursor-pointer"
                  >
                    {copiedSection === "Firewall Whitelist Guide" ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Whitelist Guide</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="text-xs text-slate-400">
                  If classroom screen-sharing fails to establish a peer-to-peer connection on campus Wi-Fi, hand these configuration requirements to your network administrator:
                </p>

                <div className="space-y-3 bg-[#0F172A] p-4 rounded-lg border border-slate-800 font-mono text-xs">
                  <div>
                    <span className="text-indigo-400 font-bold block mb-1">1. Signaling Socket Connection</span>
                    <span className="text-slate-300">Allow outbound <code className="bg-slate-950 px-1 py-0.5 rounded text-indigo-300">TCP</code> to ports <code className="bg-slate-950 px-1 py-0.5 rounded text-white">80, 443</code> for WebSocket signaling traffic.</span>
                  </div>
                  <div>
                    <span className="text-indigo-400 font-bold block mb-1">2. STUN Server Connectivity</span>
                    <span className="text-slate-300">Allow outbound <code className="bg-slate-950 px-1 py-0.5 rounded text-indigo-300">UDP</code> to port <code className="bg-slate-950 px-1 py-0.5 rounded text-white">19302</code> on standard Google STUN domains.</span>
                  </div>
                  <div>
                    <span className="text-indigo-400 font-bold block mb-1">3. Peer-to-Peer Inter-Subnet Delivery</span>
                    <span className="text-slate-300">Allow ephemeral / local subnet <code className="bg-slate-950 px-1 py-0.5 rounded text-indigo-300">UDP</code> traffic on ports <code className="bg-slate-950 px-1 py-0.5 rounded text-white">1024 - 65535</code> between local devices.</span>
                  </div>
                </div>
              </div>

              {/* Custom ICE servers configuration */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                    Custom ICE / STUN / TURN Servers (JSON Array)
                  </label>
                  <button
                    onClick={handleReset}
                    className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer transition-colors"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Reset to Default STUN
                  </button>
                </div>

                <p className="text-xs text-slate-400">
                  If your college network requires a custom STUN/TURN relay server, enter your enterprise WebRTC ICE configuration below:
                </p>

                <textarea
                  value={jsonInput}
                  onChange={(e) => {
                    setJsonInput(e.target.value);
                    setValidationError(null);
                  }}
                  className="w-full h-36 font-mono text-xs bg-slate-950 text-slate-200 border border-slate-800 focus:border-indigo-500 rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none transition-all"
                  placeholder='[\n  { "urls": "stun:stun.l.google.com:19302" }\n]'
                  id="ice-servers-textarea"
                />

                {validationError && (
                  <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 px-3 py-1.5 rounded-lg">
                    {validationError}
                  </p>
                )}
              </div>
            </div>

            {/* Footer actions */}
            <div className="p-5 border-t border-slate-800 bg-slate-950 flex items-center justify-end gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-800 rounded-xl font-medium text-xs cursor-pointer transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-medium text-xs rounded-xl shadow-lg shadow-indigo-500/20 cursor-pointer transition-all"
                id="save-ice-btn"
              >
                Save Settings
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
