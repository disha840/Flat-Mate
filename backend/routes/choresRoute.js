
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/auth");
const checkHouseholdMembership = require("../middlewares/houseHoldModdleware");
const checkPermission = require("../middlewares/permissionMiddleware");

const {
  getChores,
  createChore,
  updateChore,
  completeChore,
  deleteChore,
} = require("../controllers/choresController");

// Get all household chores
router.get(
  "/all-chores",
  authMiddleware,
  checkHouseholdMembership,
  checkPermission("chores:view"),
  getChores
);

// Create chore
router.post(
  "/add-chore",
  authMiddleware,
  checkHouseholdMembership,
  checkPermission("chores:create"),
  createChore
);

// Update chore
router.patch(
  "/:id/update-chore",
  authMiddleware,
  checkHouseholdMembership,
  checkPermission("chores:update"),
  updateChore
);

// Complete assigned chore
router.patch(
  "/:id/complete",
  authMiddleware,
  checkHouseholdMembership,
  checkPermission("chores:complete"),
  completeChore
);

// Delete chore
router.delete(
  "/:id/chore",
  authMiddleware,
  checkHouseholdMembership,
  checkPermission("chores:delete"),
  deleteChore
);

module.exports = router;
