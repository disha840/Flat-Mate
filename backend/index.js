
const express = require("express");
require("dotenv").config();

const http = require("http");
const os = require("os");
const jwt = require("jsonwebtoken");
const cookie = require("cookie");
const cors = require("cors");
const fileupload = require("express-fileupload");
const cookieParser = require("cookie-parser");

const startChoreCron = require("./cron/chorCron");

// Routes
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

// ========================================
// EXPRESS APP
// ========================================

const app = express();

// ========================================
// HTTP SERVER
// ========================================

const server = http.createServer(app);

// ========================================
// SOCKET.IO
// ========================================

const { Server } = require("socket.io");

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    credentials: true,
  },
});

// Make io accessible inside controllers
app.set("io", io);

// ========================================
// CORS
// ========================================

app.use(
  cors({
    origin:[ "https://flat-mate-roan.vercel.app","https://flat-mate-git-main-quick-kart2.vercel.app"],
    credentials: true,
  })
);

// ========================================
// GOOGLE OAUTH COMPATIBILITY
// ========================================

app.use((req, res, next) => {
  res.setHeader(
    "Cross-Origin-Opener-Policy",
    "same-origin-allow-popups"
  );

  next();
});

// ========================================
// REQUEST LOGGER
// ========================================

app.use((req, res, next) => {
  console.log(
    "REQUEST RECEIVED:",
    req.method,
    req.originalUrl
  );

  next();
});

// ========================================
// BODY PARSERS
// ========================================

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());

// ========================================
// FILE UPLOAD MIDDLEWARE
// ========================================

app.use(
  fileupload({
    useTempFiles: true,
    tempFileDir: os.tmpdir(),
    limits: {
      fileSize: 5 * 1024 * 1024,
    },
    abortOnLimit: true,
    safeFileNames: true,
    preserveExtension: true,
  })
);

// ========================================
// API ROUTES
// ========================================

app.use("/user", userRoute);

app.use("/households", houseHoldRoute);

app.use("/invitation", invitationRoute);

app.use("/chores", choreRoute);

app.use("/expense", expenseRoute);

app.use("/balance", balanceRoute);

app.use("/settlement", settlementRoute);

app.use("/notification", notificationRoute);

app.use("/admin-user", adminRoute);

// ========================================
// SOCKET AUTHENTICATION
// ========================================

io.use((socket, next) => {
  try {
    const cookies = cookie.parse(
      socket.handshake.headers.cookie || ""
    );

    const token = cookies.token;

    if (!token) {
      return next(
        new Error("Authentication required")
      );
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    socket.userId = decoded.id;

    next();
  } catch (error) {
    next(
      new Error("Invalid or expired token")
    );
  }
});

// ========================================
// SOCKET CONNECTION
// ========================================

io.on("connection", (socket) => {
  console.log("User connected:", socket.userId);

  // Automatically join user's private room
  socket.join(socket.userId.toString());

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.userId);
  });
});

// ========================================
// START SERVER
// ========================================

server.listen(4000, () => {
  console.log("Server is running on port 4000");

  startChoreCron();
});
