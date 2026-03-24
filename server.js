import express from "express";
import http from "http";
import next from "next";
import { Server } from "socket.io";

const dev = process.env.NODE_ENV !== "production";
const nextApp = next({ dev });
const handle = nextApp.getRequestHandler();
const PORT = process.env.PORT || 3001;

nextApp.prepare().then(() => {
  const app = express();
  const server = http.createServer(app);

  const io = new Server(server, {
    cors: {
      origin:
        process.env.NODE_ENV === "production"
          ? "https://www.apnaration.com"
          : "http://localhost:3000",
      credentials: true,
    },
    transports: ["websocket", "polling"],
  });

  global.io = io;

  io.on("connection", (socket) => {
    const { id, role } = socket.handshake.auth || {};

    if (!id || !role) {
      console.log("❌ Missing id or role, disconnecting");
      socket.disconnect();
      return;
    }

    const roomName = `${role}_${id}`;
    socket.join(roomName);
    console.log(`🟢 ${role} connected → ${id} (Socket ID: ${socket.id})`); 
    socket.emit("connected", { id, role, socketId: socket.id });

    socket.on("join-order", ({ orderId }) => {
      const orderRoom = `order_${orderId}`;
      socket.join(orderRoom);
      console.log(`${role}_${id} joined order ${orderId}`);
      socket.emit("order-joined", { orderId });
    });

    socket.on("disconnect", (reason) => {
      console.log(`🔴 ${role}_${id} disconnected - Reason: ${reason}`);
    });

    socket.on("location-update", ({ orderId, location }) => {
      console.log("📡 LOCATION UPDATE RECEIVED", orderId, location); 
      socket.to(`order_${orderId}`).emit("live-location", {
       
        location,
      });
    });

    socket.on("leave-order", ({ orderId }) => {
      socket.leave(`order_${orderId}`);
    });

    socket.on("error", (error) => {
      console.error(`⚠️ Socket error for ${role}_${id}:`, error);
    });
  });

  app.use((req, res) => {
    return handle(req, res);
  });

  server.listen(PORT, (err) => {
    if (err) throw err;
    console.log(`🚀 Server running at http://localhost:${PORT}`);
    console.log(`🔌 Socket.IO server ready`);
  });
});
