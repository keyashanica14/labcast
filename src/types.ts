export type Role = "teacher" | "student";

export type ActiveView = "home" | "teacher" | "student";

export type ConnectionStatus = "idle" | "connecting" | "connected" | "disconnected" | "error";

export interface RoomState {
  code: string;
  role: Role | null;
  status: ConnectionStatus;
  errorMessage: string | null;
  studentCount: number;
}
