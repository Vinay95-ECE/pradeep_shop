import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

/**
 * Initialize the Socket.IO client.
 * - Uses the VITE_SOCKET_URL env var.
 * - Enables credentials so HTTP‑only cookies are sent.
 * - Auto‑reconnects with a limited number of attempts.
 */
export const initSocket = (): Socket => {
  if (socket) return socket;
  const socketUrl = (import.meta.env.VITE_SOCKET_URL as string) || 'http://localhost:5001';
  socket = io(socketUrl, {
    withCredentials: true,
    transports: ['websocket'],
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });

  socket.on('connect', () => {
    console.log('🔗 Socket.IO connected, id:', socket?.id);
  });

  socket.on('disconnect', (reason) => {
    console.warn('⚠️ Socket.IO disconnected:', reason);
  });

  socket.on('error', (err) => {
    console.error('Socket error:', err);
  });

  return socket;
};

/** Return the singleton socket instance (may be null before init). */
export const getSocket = (): Socket | null => socket;
