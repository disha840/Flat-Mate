const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/auth");

const {
  getChores,
  createChore,
  updateChore,
  completeChore,
  deleteChore,
} = require("../controllers/choresController");

// Get all household chores
router.get("/all-chores", authMiddleware, getChores);

// Create chore - Admin only (checked in controller)
router.post("/add-chore", authMiddleware, createChore);

// Update chore - Admin only
router.patch("/:id/update-chore", authMiddleware, updateChore);

// Complete assigned chore
router.patch("/:id/complete", authMiddleware, completeChore);

// Delete chore - Admin only
router.delete("/:id/chore", authMiddleware, deleteChore);

module.exports = router;