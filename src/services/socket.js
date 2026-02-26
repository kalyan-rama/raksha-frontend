import { io } from "socket.io-client";

export const socket = io(
  "https://raksha-backend-2rnb.onrender.com"
);