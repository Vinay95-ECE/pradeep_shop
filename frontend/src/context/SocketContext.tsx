import React, { createContext, useContext, useEffect } from 'react';
import { initSocket, getSocket } from '../sockets/socketClient';
import { Socket } from 'socket.io-client';

const SocketContext = createContext<Socket | null>(null);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useEffect(() => {
    initSocket();
    // Cleanup on unmount
    return () => {
      const socket = getSocket();
      if (socket) socket.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const socket = getSocket();
  return <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>;
};

export const useSocket = () => useContext(SocketContext);

