import express from "express";
import http from "http";
import { Server } from "socket.io";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);

// Use cors and express.json
app.use(express.json());

// In-memory room storage
interface Room {
  code: string;
  teacherId: string;
  students: string[]; // array of student socket IDs
}

const rooms = new Map<string, Room>();
const socketToRoom = new Map<string, { roomCode: string; role: "teacher" | "student" }>();

// Socket.IO server setup
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// API routes
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// Endpoint to check if room exists
app.get("/api/rooms/:code", (req, res) => {
  const code = req.params.code.toUpperCase();
  const room = rooms.get(code);
  if (room) {
    res.json({ exists: true, hasTeacher: !!room.teacherId, studentCount: room.students.length });
  } else {
    res.json({ exists: false });
  }
});

// Socket.IO signaling logic
io.on("connection", (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Create Room (Teacher)
  socket.on("create-room", (roomCode: string) => {
    const code = roomCode.toUpperCase();
    console.log(`Teacher ${socket.id} creating room: ${code}`);

    // If room already exists, we close the old one or overwrite it
    if (rooms.has(code)) {
      const existingRoom = rooms.get(code);
      if (existingRoom) {
        io.to(code).emit("teacher-disconnected");
        // Clear old student associations
        existingRoom.students.forEach((sId) => socketToRoom.delete(sId));
      }
    }

    rooms.set(code, {
      code,
      teacherId: socket.id,
      students: [],
    });

    socketToRoom.set(socket.id, { roomCode: code, role: "teacher" });
    socket.join(code);

    socket.emit("room-created", code);
  });

  // Join Room (Student)
  socket.on("join-room", (roomCode: string) => {
    const code = roomCode.toUpperCase();
    console.log(`Student ${socket.id} trying to join room: ${code}`);

    const room = rooms.get(code);
    if (!room) {
      socket.emit("error-message", "Room does not exist.");
      return;
    }

    if (!room.teacherId) {
      socket.emit("error-message", "Teacher is not connected.");
      return;
    }

    // Join room
    room.students.push(socket.id);
    socketToRoom.set(socket.id, { roomCode: code, role: "student" });
    socket.join(code);

    socket.emit("joined-room", { roomCode: code, teacherId: room.teacherId });

    // Notify teacher that student joined
    io.to(room.teacherId).emit("student-joined", socket.id);
    
    // Broadcast updated student count to everyone in the room
    io.to(code).emit("student-count-updated", room.students.length);
    console.log(`Student ${socket.id} joined room ${code}. Total students: ${room.students.length}`);
  });

  // Offer from teacher to a specific student, or vice versa (though teacher always initiates in our design)
  socket.on("offer", ({ targetId, offer }: { targetId: string; offer: any }) => {
    console.log(`Signaling: offer from ${socket.id} to ${targetId}`);
    io.to(targetId).emit("offer", { senderId: socket.id, offer });
  });

  // Answer from student to teacher
  socket.on("answer", ({ targetId, answer }: { targetId: string; answer: any }) => {
    console.log(`Signaling: answer from ${socket.id} to ${targetId}`);
    io.to(targetId).emit("answer", { senderId: socket.id, answer });
  });

  // ICE Candidate exchange
  socket.on("ice-candidate", ({ targetId, candidate }: { targetId: string; candidate: any }) => {
    io.to(targetId).emit("ice-candidate", { senderId: socket.id, candidate });
  });

  // Clean disconnect handling
  socket.on("disconnect", () => {
    console.log(`User disconnected: ${socket.id}`);
    const registration = socketToRoom.get(socket.id);

    if (registration) {
      const { roomCode, role } = registration;
      const room = rooms.get(roomCode);

      if (role === "teacher") {
        console.log(`Teacher disconnected. Closing room: ${roomCode}`);
        // Notify all students in the room
        io.to(roomCode).emit("teacher-disconnected");

        // Clean up room and connections
        if (room) {
          room.students.forEach((sId) => {
            socketToRoom.delete(sId);
          });
        }
        rooms.delete(roomCode);
      } else if (role === "student") {
        console.log(`Student disconnected: ${socket.id} from room: ${roomCode}`);
        if (room) {
          room.students = room.students.filter((id) => id !== socket.id);
          
          // Notify teacher that student left so WebRTC connection can be destroyed
          if (room.teacherId) {
            io.to(room.teacherId).emit("student-left", socket.id);
          }

          // Broadcast updated student count
          io.to(roomCode).emit("student-count-updated", room.students.length);
        }
      }

      socketToRoom.delete(socket.id);
    }
  });
});

// Configure Vite middleware in development, or serve built assets in production
async function startServer() {
  const PORT = process.env.PORT || 3000;

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(Number(PORT), "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
