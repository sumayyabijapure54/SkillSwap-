const http = require("http");
const dotenv = require("dotenv");
const dns = require("dns");
const mongoose = require("mongoose");
const { Server } = require("socket.io");

const app = require("./app");
const Message = require("./models/Message");

const sessionRoutes = require("./routes/sessionRoutes");
app.use("/api/sessions", sessionRoutes);

const aiRoutes = require("./routes/aiRoutes");
app.use("/api/ai", aiRoutes);

dotenv.config();

// Optional: Helps if you have DNS issues with MongoDB Atlas
dns.setServers(["8.8.8.8", "1.1.1.1"]);

// Create HTTP server
const server = http.createServer(app);

// Create Socket.IO server
const io = new Server(server, {
  cors: {
    origin: "*", // Change this to your frontend URL in production
    methods: ["GET", "POST"],
  },
});

// Store online users
const onlineUsers = new Map();

io.on("connection", (socket) => {
  console.log("✅ Socket connected:", socket.id);

  // Identify logged-in user
  socket.on("identify", (userId) => {
    socket.userId = userId;
    onlineUsers.set(userId, socket.id);

    console.log(`User ${userId} is online`);
  });

  // ==========================
  // Real-time Messaging
  // ==========================
  socket.on("send_message", async ({ sender, receiver, text }) => {
    try {
      const message = await Message.create({
        sender,
        receiver,
        text,
      });

      const receiverSocket = onlineUsers.get(receiver);

      if (receiverSocket) {
        io.to(receiverSocket).emit("receive_message", message);
      }

      socket.emit("message_sent", message);
    } catch (err) {
      socket.emit("message_error", {
        message: err.message,
      });
    }
  });

  // ==========================
  // WebRTC Call Signaling
  // ==========================
  socket.on("call_user", ({ to, from, signalData, callerName }) => {
    const receiverSocket = onlineUsers.get(to);

    if (receiverSocket) {
      io.to(receiverSocket).emit("incoming_call", {
        from,
        signalData,
        callerName,
      });
    } else {
      socket.emit("call_error", {
        message: "User is offline",
      });
    }
  });

  socket.on("answer_call", ({ to, signalData }) => {
    const callerSocket = onlineUsers.get(to);

    if (callerSocket) {
      io.to(callerSocket).emit("call_accepted", {
        signalData,
      });
    }
  });

  socket.on("reject_call", ({ to }) => {
    const callerSocket = onlineUsers.get(to);

    if (callerSocket) {
      io.to(callerSocket).emit("call_rejected");
    }
  });

  socket.on("end_call", ({ to }) => {
    const otherSocket = onlineUsers.get(to);

    if (otherSocket) {
      io.to(otherSocket).emit("call_ended");
    }
  });

  // ==========================
  // Live Location Sharing
  // ==========================
  socket.on("share_location", ({ userId, latitude, longitude }) => {
    socket.broadcast.emit("location_update", {
      userId,
      latitude,
      longitude,
    });
  });

  // --- Live location sharing ---
  socket.on("share_location", ({ userId, latitude, longitude }) => {
    // Broadcast to everyone the user is connected/following, except themselves
    socket.broadcast.emit("location_update", { userId, latitude, longitude });
  });

  // ==========================
  // Disconnect
  // ==========================
  socket.on("disconnect", () => {
    if (socket.userId) {
      onlineUsers.delete(socket.userId);
      console.log(`User ${socket.userId} went offline`);
    }

    console.log("❌ Socket disconnected:", socket.id);
  });
});

// ==========================
// MongoDB Connection
// ==========================
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("✅ Connected to MongoDB Atlas");

    const PORT = process.env.PORT || 5001;

    server.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection failed:", err.message);
  });