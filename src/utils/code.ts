/**
 * Generates a unique 6-character uppercase room code.
 * Excludes visually similar characters (O, 0, I, 1) for better legibility.
 */
export function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let result = "";
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}
