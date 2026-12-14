const express=require("express");
const router=express.Router();
const authMiddleware=require("../middlewares/auth")

const {
  createCashSettlement,acceptCashSettlement,rejectCashSettlement, getPendingCashRequests
} = require("../controllers/settlementController");

router.post("/cash-settlement", authMiddleware, createCashSettlement);

router.patch("/:id/accept", authMiddleware, acceptCashSettlement);

router.patch("/:id/reject", authMiddleware, rejectCashSettlement);
router.get(
  "/pending-requests",
  authMiddleware,
  getPendingCashRequests
);

module.exports=router;