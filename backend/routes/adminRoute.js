
const express = require("express");
const router = express.Router();

const {
  getAllUsers,
  getUserDetails,
  updateUser,
  deleteUser,
} = require("../controllers/adminContoller");


const authMiddleware = require("../middlewares/auth");
const checkSuperAdmin=require("../middlewares/checkSuperAdmin")

router.get("/all-users" ,authMiddleware,checkSuperAdmin, getAllUsers);

router.get("/user/:id", authMiddleware,checkSuperAdmin, getUserDetails);

router.put("/user/:id", authMiddleware,checkSuperAdmin, updateUser);

router.delete("/user/:id", authMiddleware, checkSuperAdmin,deleteUser);

module.exports = router;
