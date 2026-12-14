
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/auth");

const {
  getNotifications,
  markNotificationAsRead,
} = require("../controllers/notificationController");

router.get("/get-notifications", authMiddleware, getNotifications);

router.patch("/:id/read", authMiddleware, markNotificationAsRead);

module.exports = router;
