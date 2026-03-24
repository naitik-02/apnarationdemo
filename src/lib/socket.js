import { io } from "socket.io-client";

let sockets = {
  user: null,
  seller: null,
  delivery: null,
};

const SOCKET_URL = process.env.NEXT_PUBLIC_SERVER || "http://localhost:3000";

/**
 * @param {Object} params
 * @param {string} params.id
 * @param {string} params.role
 * @returns {Socket}
 */
const connectSocket = ({ id, role }) => {
  if (!id || !role) {
    console.error("❌ Missing id or role for socket connection");
    return null;
  }

  if (!["user", "seller", "delivery"].includes(role)) {
    console.error("❌ Invalid role:", role);
    return null;
  }

  console.log(`🔥 Connecting ${role} socket:`, id);

  if (sockets[role]?.connected) {
    console.log(`✅ ${role} socket already connected:`, sockets[role].id);
    return sockets[role];
  }

  if (sockets[role]) {
    console.log(`🔄 Disconnecting old ${role} socket`);
    sockets[role].disconnect();
    sockets[role] = null;
  }

  sockets[role] = io(SOCKET_URL, {
    withCredentials: true,
    transports: ["websocket", "polling"],
    auth: { id, role },
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
  });

  sockets[role].on("connect", () => {
    console.log(`✅ ${role.toUpperCase()} socket connected:`, sockets[role].id);
  });

  sockets[role].on("connected", (data) => {
    console.log(`✅ Server confirmed ${role} connection:`, data);
  });

  sockets[role].on("disconnect", (reason) => {
    console.log(`❌ ${role.toUpperCase()} socket disconnected:`, reason);
    if (reason === "io server disconnect") {
      sockets[role]?.connect();
    }
  });

  sockets[role].on("connect_error", (err) => {
    console.error(
      `⚠️ ${role.toUpperCase()} socket connect error:`,
      err.message,
    );
  });

  sockets[role].on("reconnect", (attemptNumber) => {
    console.log(
      `🔄 ${role.toUpperCase()} socket reconnected after ${attemptNumber} attempts`,
    );
  });

  return sockets[role];
};

const disconnectSocket = (role) => {
  if (role && sockets[role]) {
    if (role && sockets[role]) {
      console.log(`🔴 Disconnecting ${role} socket`);
      sockets[role].disconnect();
      sockets[role] = null;
    } else if (!role) {
      console.log("🔴 Disconnecting all sockets");
      Object.keys(sockets).forEach((key) => {
        if (sockets[key]) {
          sockets[key].disconnect();
        }
      });
    }
  }
};

/**
 * Get socket instance for a specific role
 */
const getSocket = (role) => {
  if (!sockets[role]) {
    console.warn(`⚠️ ${role} socket not initialized`);
  }
  return sockets[role];
};

/**
 * Emit event to a specific role's socket
 */
const emitEvent = (role, event, data) => {
  const socket = sockets[role];
  if (socket?.connected) {
    socket.emit(event, data);
    console.log(`📤 [${role.toUpperCase()}] Emitted event: ${event}`, data);
  } else {
    console.error(`⚠️ Cannot emit event. ${role} socket not connected.`);
  }
};

/**
 * Listen to event on a specific role's socket
 */
const onEvent = (role, event, callback) => {
  const socket = sockets[role];
  if (socket) {
    socket.on(event, callback);
    console.log(`👂 [${role.toUpperCase()}] Listening to event: ${event}`);
  } else {
    console.error(`⚠️ Cannot listen to event. ${role} socket not initialized.`);
  }
};

/**
 * Remove event listener from a specific role's socket
 */
const offEvent = (role, event, callback) => {
  const socket = sockets[role];
  if (socket) {
    socket.off(event, callback);
    console.log(`🔇 [${role.toUpperCase()}] Removed listener for: ${event}`);
  }
};

const joinOrderRoom = (role, orderId) => {
  const socket = sockets[role];
  if (socket?.connected) {
    console.log(`📤 Emitting join-order with orderId: ${orderId}`); // ✅ ADD THIS
    socket.emit("join-order", { orderId }); // Make sure orderId is a string
    console.log(`📦 [${role.toUpperCase()}] Joined order_${orderId}`);
  } else {
    console.error(`❌ Socket not connected for role: ${role}`);
  }
};

/**
 * Leave a room
 */
const leaveOrderRoom = (role, orderId) => {
  const socket = sockets[role];
  if (socket?.connected) {
    socket.emit("leave-order", { orderId });
  }
};

const updateLocation = (orderId, location) => {
  const socket = sockets.delivery;
  if (socket?.connected) {
    socket.emit("location-update", {
      orderId,
      location,
    });
  }
};

const getConnectionStatus = () => {
  return {
    user: sockets.user?.connected || false,
    seller: sockets.seller?.connected || false,
    delivery: sockets.delivery?.connected || false,
  };
};

export {
  connectSocket,
  disconnectSocket,
  getSocket,
  emitEvent,
  onEvent,
  offEvent,
  joinOrderRoom,
  leaveOrderRoom,
  updateLocation,
  getConnectionStatus,
};
