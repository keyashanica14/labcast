# LabCast 📺

LabCast is a modern, lightweight, production-ready classroom screen-sharing platform. Built with **React, Vite, Express, and Socket.IO**, it implements peer-to-peer live stream broadcasting using **WebRTC** without requiring signups, plugins, or databases.

This is a **one-to-many live streaming tool** tailored specifically for classrooms:
- **No registration or signups** needed.
- **No video conferencing bloat**: No webcam, no microphone, no chat, no recording, no remote control, and no file sharing.
- **Pure live screen-sharing**: Teachers create rooms with a unique 6-character code, start screen capturing via standard browser media APIs, and students watch the feed in real-time.

---

## 🚀 Key Features

*   **Zero friction**: Generate a code and share in 2 clicks.
*   **Modern Visual Identity**: High-contrast slate-dark cockpit with precise visual cues, active share indicators, and responsive media containers.
*   **Real-time Audience Tracking**: Live display of active connected student counts on the teacher's dashboard.
*   **Robust Signaling Server**: Direct WebRTC peer connection creation and exchange utilizing Google's public STUN server.
*   **Visual Resiliency**: Automatic room closure upon teacher disconnection and automatic student session cleanups.
*   **Fluid Navigation**: Single-page smooth layout transitions driven by `@motion/react`.

---

## 🛠️ Tech Stack & Architecture

- **Frontend**: React (v19), Vite, Tailwind CSS (v4), Motion.
- **Backend**: Node.js, Express, Socket.IO.
- **Signaling & Streaming**: WebRTC (`RTCPeerConnection`), using Google's public STUN server (`stun:stun.l.google.com:19302`).
- **State Management**: Fully memory-based backend (no persistent database required).

### Socket.IO Event Signaling Matrix

| Event | Direction | Payload | Purpose |
| :--- | :--- | :--- | :--- |
| `create-room` | Client → Server | `roomCode: string` | Registers a teacher as the host of the given room code. |
| `join-room` | Client → Server | `roomCode: string` | Registers a student as an active viewer in the given room code. |
| `student-joined` | Server → Client | `studentId: string` | Informs the teacher that a new student joined, prompting a new WebRTC offer creation. |
| `offer` | Client ↔ Client | `{ targetId, offer }` | Transmits the WebRTC SDP offer from the teacher to a specific student. |
| `answer` | Client ↔ Client | `{ targetId, answer }` | Transmits the WebRTC SDP answer from a student back to the teacher. |
| `ice-candidate` | Client ↔ Client | `{ targetId, candidate }` | Exchanges ICE candidate connectivity information. |
| `student-left` | Server → Client | `studentId: string` | Informs the teacher that a student disconnected, tearing down the associated `RTCPeerConnection`. |
| `teacher-disconnected` | Server → Client | - | Informs all active students that the teacher disconnected, gracefully ending their stream. |

---

## 📦 Getting Started & Installation

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [npm](https://www.npmjs.com/) (v9 or higher)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
A `.env.example` file is included in the project directory. For development and container routing, standard environment configurations are pre-defined.

```env
PORT=3000
NODE_ENV=development
```

### 3. Run Development Server
To launch both the frontend dev server and the backend Express/Socket.IO server concurrently:
```bash
npm run dev
```
Navigate to `http://localhost:3000` in your web browser.

### 4. Build for Production
To bundle the frontend application with Vite and compile the Express TypeScript backend into a single, highly-optimized CommonJS file:
```bash
npm run build
```

This generates:
- Built static assets in `dist/`
- Compiled server file at `dist/server.cjs`

### 5. Start Production Server
```bash
npm run start
```

---

## 📂 Codebase Structure

```text
├── assets/                  # Public assets
├── dist/                    # Compiled distribution assets
├── server.ts                # Full-stack Custom Express + Socket.IO server
├── src/
│   ├── components/
│   │   ├── HomeView.tsx     # Landing page (Create Room & Join Session)
│   │   ├── Navbar.tsx       # Standard branding header
│   │   ├── StudentDashboard.tsx # Student live-view theater & disconnect screens
│   │   ├── TeacherDashboard.tsx # Teacher streaming panel & controllers
│   │   └── Toast.tsx        # Toast alerts & notification bubble
│   ├── hooks/
│   │   └── useLabCast.ts    # Custom WebRTC & socket interaction hooks
│   ├── utils/
│   │   └── code.ts          # Legible alphanumeric room code generator
│   ├── App.tsx              # Main orchestrator component
│   ├── index.css            # Tailwind & typography directives
│   ├── main.tsx             # DOM entry point
│   └── types.ts             # Global TypeScript types & interface declarations
├── package.json             # Build configuration & scripts
└── tsconfig.json            # TypeScript configuration
```

---

## 📝 Usage Guide

1.  **Teacher Flow**:
    -   Click **Create Room** on the homepage.
    -   Copy the unique 6-digit room code and distribute it to students.
    -   Click **Start Sharing Screen**, and select the monitor, window, or browser tab to broadcast.
2.  **Student Flow**:
    -   Input the 6-character code on the homepage and click **Join Room**.
    -   The system joins the stream. The student will see a loading indicator until the teacher goes live.
    -   Click **Fullscreen** to expand the presentation.
3.  **Graceful Termination**:
    -   If the teacher clicks **Stop Sharing**, the stream halts but the room remains open.
    -   If the teacher clicks **End Session** or closes their tab, the room is deleted from the server and all students are returned to the home screen.
