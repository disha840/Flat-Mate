
const express = require("express");
require("dotenv").config();

const http = require("http");
const jwt = require("jsonwebtoken");
const cookie = require("cookie");
const cors = require("cors");
const fileupload = require("express-fileupload");
const cookieParser = require("cookie-parser");

const startChoreCron = require("./cron/chorCron");

const choreRoute = require("./routes/choresRoute");
const balanceRoute = require("./routes/balanceRoute");
const userRoute = require("./routes/userRoute");
const notificationRoute = require("./routes/notificationRoute");
const settlementRoute = require("./routes/settlementroute");
const invitationRoute = require("./routes/invitationRoute");
const houseHoldRoute = require("./routes/houseHoldRoute");
const expenseRoute = require("./routes/expenseRoute");
const adminRoute = require("./routes/adminRoute");

require("./database/db");

const app = express();

// HTTP server
const server = http.createServer(app);

// Socket.IO
const { Server } = require("socket.io");

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    credentials: true,
  },
});

// Express CORS middleware
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

// Google OAuth popup compatibility
app.use((req, res, next) => {
  res.setHeader(
    "Cross-Origin-Opener-Policy",
    "same-origin-allow-popups"
  );
  next();
});

// Other middleware
app.use(express.json());
app.use(cookieParser());
app.use(fileupload({ useTempFiles: true }));

// Routes
app.use("/user", userRoute);
app.use("/households", houseHoldRoute);
app.use("/invitation", invitationRoute);
app.use("/chores", choreRoute);
app.use("/expense", expenseRoute);
app.use("/balance", balanceRoute);
app.use("/settlement", settlementRoute);
app.use("/notification", notificationRoute);
app.use("/admin-user", adminRoute);

// Socket authentication
io.use((socket, next) => {
  try {
    const cookies = cookie.parse(
      socket.handshake.headers.cookie || ""
    );

    const token = cookies.token;

    if (!token) {
      return next(new Error("Authentication required"));
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    socket.userId = decoded.id;

    next();
  } catch (error) {
    next(new Error("Invalid or expired token"));
  }
});

// Socket connection
io.on("connection", (socket) => {
  console.log("User connected:", socket.userId);

  // Automatically join user's private room
  socket.join(socket.userId.toString());

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.userId);
  });
});

app.use((req, res, next) => {
  console.log("REQUEST RECEIVED:", req.method, req.originalUrl);
  next();
});

// Make io accessible inside controllers
app.set("io", io);

// Start server
server.listen(4000, () => {
  console.log("Server is running on port 4000");
  startChoreCron();
});
