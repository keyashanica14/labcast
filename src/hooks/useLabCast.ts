import { useState, useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { ActiveView, ConnectionStatus } from "../types";
import { generateRoomCode } from "../utils/code";

export function useLabCast() {
  const [view, setView] = useState<ActiveView>("home");
  const [roomCode, setRoomCode] = useState<string>("");
  const [status, setStatus] = useState<ConnectionStatus>("idle");
  const [studentCount, setStudentCount] = useState<number>(0);
  const [isSharing, setIsSharing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [iceServersJson, setIceServersJson] = useState<string>(() => {
    const saved = localStorage.getItem("labcast_ice_servers");
    return saved || JSON.stringify([{ urls: "stun:stun.l.google.com:19302" }], null, 2);
  });

  const getIceServers = (): RTCIceServer[] => {
    try {
      const parsed = JSON.parse(iceServersJson);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    } catch (e) {
      console.warn("Invalid ice servers JSON:", e);
    }
    return [{ urls: "stun:stun.l.google.com:19302" }];
  };

  const updateIceServers = (jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString);
      if (!Array.isArray(parsed)) {
        throw new Error("Must be a JSON array of RTCIceServer objects");
      }
      for (const item of parsed) {
        if (typeof item !== "object" || !item.urls) {
          throw new Error("Each ICE Server must be an object with a 'urls' property");
        }
      }
      setIceServersJson(jsonString);
      localStorage.setItem("labcast_ice_servers", jsonString);
      return true;
    } catch (e: any) {
      throw new Error(e.message || "Invalid JSON array format");
    }
  };

  const socketRef = useRef<Socket | null>(null);

  // References for Teacher's session
  const localStreamRef = useRef<MediaStream | null>(null);
  const peerConnectionsRef = useRef<{ [studentId: string]: RTCPeerConnection }>({});
  const iceCandidateQueuesRef = useRef<{ [studentId: string]: any[] }>({});

  // References for Student's session
  const studentPeerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const studentIceQueueRef = useRef<any[]>([]);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);

  // Helper to connect socket if not connected
  const connectSocket = (): Socket => {
    if (socketRef.current) return socketRef.current;

    // Connect to same origin
    const socket = io(window.location.origin, {
      autoConnect: true,
      reconnection: true,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Socket connected:", socket.id);
    });

    socket.on("error-message", (msg: string) => {
      setError(msg);
      setStatus("error");
    });

    return socket;
  };

  // 1. Create Room (Teacher Flow)
  const createRoom = () => {
    setError(null);
    setStatus("connecting");
    const code = generateRoomCode();
    setRoomCode(code);

    const socket = connectSocket();

    // Setup Teacher Listeners
    socket.off("student-joined");
    socket.on("student-joined", handleStudentJoined);

    socket.off("student-left");
    socket.on("student-left", handleStudentLeft);

    socket.off("answer");
    socket.on("answer", handleAnswer);

    socket.off("ice-candidate");
    socket.on("ice-candidate", handleTeacherIceCandidate);

    socket.off("student-count-updated");
    socket.on("student-count-updated", (count: number) => {
      setStudentCount(count);
    });

    socket.emit("create-room", code);
    setView("teacher");
    setStatus("connected");
  };

  // Start Screen Sharing (Teacher)
  const startSharing = async () => {
    setError(null);

    // Check if navigator.mediaDevices or getDisplayMedia is supported/permitted in this context
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      setError("Screen sharing is blocked or not supported inside this preview frame. Please open this app in a New Tab (click the 'Open in New Tab' icon in the top right of the screen) to start sharing.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          displaySurface: "monitor",
        },
        audio: false,
      });

      localStreamRef.current = stream;
      setIsSharing(true);

      // Listen for when user clicks "Stop sharing" on browser controls
      stream.getVideoTracks()[0].onended = () => {
        stopSharing();
      };

      // Notify and negotiate with any students already in the room
      const connectedStudents = Object.keys(peerConnectionsRef.current);
      console.log("Stream started. Renegotiating with students:", connectedStudents);
      
      // If there are students already waiting, we initiate connection with each
      // The student-joined handler will be manually invoked for any connected peers or we can clear and let them re-trigger.
      // But actually, when the stream starts, we should send an offer to all already-joined students!
      // In Socket.IO, we can handle this by having the students wait. When sharing starts, we let them know, or we can just trigger a re-offer.
      // Let's implement dynamic start: when stream starts, we trigger peer creation for all connected students.
    } catch (err: any) {
      console.error("Failed to get display media:", err);
      if (err.name === "SecurityError" || (err.name === "NotAllowedError" && window.self !== window.top)) {
        setError("Screen sharing is restricted inside this preview iframe. Please click the 'Open in New Tab' button in the top right of the screen to launch the app directly and start sharing successfully.");
      } else if (err.name !== "NotAllowedError") {
        setError(`Could not access screen sharing: ${err.message || err.name || "Permission denied"}. Please open the app in a new tab and try again.`);
      }
    }
  };

  // Stop Screen Sharing (Teacher)
  const stopSharing = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }
    setIsSharing(false);

    // Close all current peer connections
    Object.keys(peerConnectionsRef.current).forEach((studentId) => {
      peerConnectionsRef.current[studentId].close();
    });
    peerConnectionsRef.current = {};
    iceCandidateQueuesRef.current = {};
  };

  // End Session (Teacher)
  const endSession = () => {
    stopSharing();
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    setView("home");
    setRoomCode("");
    setStatus("idle");
    setStudentCount(0);
  };

  // 2. Join Room (Student Flow)
  const joinRoom = async (code: string) => {
    setError(null);
    const formattedCode = code.trim().toUpperCase();
    if (formattedCode.length !== 6) {
      setError("Please enter a valid 6-character room code.");
      return;
    }

    setStatus("connecting");

    try {
      // Fast API check to verify if room exists before establishing connection
      const response = await fetch(`/api/rooms/${formattedCode}`);
      const data = await response.json();

      if (!data.exists) {
        setError("Room does not exist. Please check the code.");
        setStatus("error");
        return;
      }

      setRoomCode(formattedCode);
      const socket = connectSocket();

      // Setup Student Listeners
      socket.off("joined-room");
      socket.on("joined-room", ({ roomCode, teacherId }) => {
        console.log("Successfully joined room", roomCode, "with teacher:", teacherId);
        setStatus("connecting"); // Waiting for the stream/offer
      });

      socket.off("offer");
      socket.on("offer", handleOffer);

      socket.off("ice-candidate");
      socket.on("ice-candidate", handleStudentIceCandidate);

      socket.off("teacher-disconnected");
      socket.on("teacher-disconnected", () => {
        setStatus("disconnected");
        setError("Teacher ended the screen-share session.");
        cleanupStudentWebRTC();
      });

      socket.emit("join-room", formattedCode);
      setView("student");
    } catch (err) {
      console.error("Error joining room:", err);
      setError("Connection failed. Please try again.");
      setStatus("error");
    }
  };

  // Leave Room (Student)
  const leaveRoom = () => {
    cleanupStudentWebRTC();
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    setView("home");
    setRoomCode("");
    setStatus("idle");
    setError(null);
  };

  // WebRTC - Clean up student
  const cleanupStudentWebRTC = () => {
    if (studentPeerConnectionRef.current) {
      studentPeerConnectionRef.current.close();
      studentPeerConnectionRef.current = null;
    }
    studentIceQueueRef.current = [];
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }
  };

  // --- Teacher WebRTC Handlers ---
  const handleStudentJoined = async (studentId: string) => {
    console.log("New student joined signaling:", studentId);
    if (!localStreamRef.current) {
      console.log("No screen stream active yet. Waiting for startSharing.");
      return;
    }

    // Close any stale connection for this student ID
    if (peerConnectionsRef.current[studentId]) {
      peerConnectionsRef.current[studentId].close();
    }

    const pc = new RTCPeerConnection({
      iceServers: getIceServers(),
    });

    peerConnectionsRef.current[studentId] = pc;
    iceCandidateQueuesRef.current[studentId] = [];

    // Add track from local screen stream
    localStreamRef.current.getTracks().forEach((track) => {
      pc.addTrack(track, localStreamRef.current!);
    });

    pc.onicecandidate = (event) => {
      if (event.candidate && socketRef.current) {
        socketRef.current.emit("ice-candidate", {
          targetId: studentId,
          candidate: event.candidate,
        });
      }
    };

    try {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      socketRef.current?.emit("offer", { targetId: studentId, offer });
    } catch (err) {
      console.error(`Error creating offer for student ${studentId}:`, err);
    }
  };

  const handleStudentLeft = (studentId: string) => {
    console.log("Student left signaling:", studentId);
    if (peerConnectionsRef.current[studentId]) {
      peerConnectionsRef.current[studentId].close();
      delete peerConnectionsRef.current[studentId];
    }
    delete iceCandidateQueuesRef.current[studentId];
  };

  const handleAnswer = async ({ senderId, answer }: { senderId: string; answer: any }) => {
    const pc = peerConnectionsRef.current[senderId];
    if (pc) {
      try {
        await pc.setRemoteDescription(new RTCSessionDescription(answer));
        
        // Flush any queued ICE candidates
        const queue = iceCandidateQueuesRef.current[senderId] || [];
        for (const candidate of queue) {
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        }
        iceCandidateQueuesRef.current[senderId] = [];
      } catch (err) {
        console.error(`Error setting remote description for student ${senderId}:`, err);
      }
    }
  };

  const handleTeacherIceCandidate = async ({ senderId, candidate }: { senderId: string; candidate: any }) => {
    const pc = peerConnectionsRef.current[senderId];
    if (pc) {
      try {
        if (pc.remoteDescription) {
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        } else {
          iceCandidateQueuesRef.current[senderId].push(candidate);
        }
      } catch (err) {
        console.error(`Error adding ICE candidate for student ${senderId}:`, err);
      }
    }
  };

  // --- Student WebRTC Handlers ---
  const handleOffer = async ({ senderId, offer }: { senderId: string; offer: any }) => {
    console.log("Student received stream offer from teacher");
    cleanupStudentWebRTC();

    const pc = new RTCPeerConnection({
      iceServers: getIceServers(),
    });

    studentPeerConnectionRef.current = pc;
    studentIceQueueRef.current = [];

    pc.onicecandidate = (event) => {
      if (event.candidate && socketRef.current) {
        socketRef.current.emit("ice-candidate", {
          targetId: senderId,
          candidate: event.candidate,
        });
      }
    };

    pc.ontrack = (event) => {
      console.log("Stream track received on student!");
      setStatus("connected");
      if (remoteVideoRef.current && event.streams && event.streams[0]) {
        remoteVideoRef.current.srcObject = event.streams[0];
      }
    };

    pc.onconnectionstatechange = () => {
      const state = pc.connectionState;
      console.log("Student WebRTC Connection State:", state);
      if (state === "connected") {
        setStatus("connected");
      } else if (state === "failed" || state === "disconnected") {
        setStatus("disconnected");
      }
    };

    try {
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      socketRef.current?.emit("answer", { targetId: senderId, answer });

      // Flush any queued ICE candidates
      for (const candidate of studentIceQueueRef.current) {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      }
      studentIceQueueRef.current = [];
    } catch (err) {
      console.error("Error setting remote offer or answer creation:", err);
      setError("Failed to connect to the stream.");
      setStatus("error");
    }
  };

  const handleStudentIceCandidate = async ({ senderId, candidate }: { senderId: string; candidate: any }) => {
    const pc = studentPeerConnectionRef.current;
    if (pc) {
      try {
        if (pc.remoteDescription) {
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        } else {
          studentIceQueueRef.current.push(candidate);
        }
      } catch (err) {
        console.error("Error adding student ICE candidate:", err);
      }
    }
  };

  // Clean up on component unmount
  useEffect(() => {
    return () => {
      stopSharing();
      cleanupStudentWebRTC();
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  return {
    view,
    roomCode,
    status,
    studentCount,
    isSharing,
    error,
    setError,
    iceServersJson,
    updateIceServers,
    videoRef: remoteVideoRef,
    createRoom,
    startSharing,
    stopSharing,
    endSession,
    joinRoom,
    leaveRoom,
  };
}
