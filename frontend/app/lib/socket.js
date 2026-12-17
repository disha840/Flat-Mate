
import { io } from "socket.io-client";

const socket = io("https://flat-mate-vtj9.onrender.com", {
  withCredentials: true,
  autoConnect: false,
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
});

export default socket;