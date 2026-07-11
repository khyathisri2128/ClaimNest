import { io } from 'socket.io-client';

// Singleton Socket.io client — connects once, reused everywhere
const socket = io('http://localhost:5000', {
  transports: ['websocket', 'polling'],
  autoConnect: true,
  reconnection: true,
  reconnectionAttempts: 10,
  reconnectionDelay: 1500,
});

export default socket;
