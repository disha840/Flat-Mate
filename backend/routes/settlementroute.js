const express=require("express");
const router=express.Router();
const authMiddleware=require("../middlewares/auth")
const checkHouseholdMembership=require("../middlewares/houseHoldModdleware")
const checkPermission=require("../middlewares/permissionMiddleware")
const {
  createCashSettlement,acceptCashSettlement,rejectCashSettlement, getPendingCashRequests
} = require("../controllers/settlementController");

router.post("/cash-settlement", authMiddleware,checkHouseholdMembership, checkPermission("settlement:create"),createCashSettlement);

router.patch("/:id/accept", authMiddleware,checkHouseholdMembership, acceptCashSettlement);

router.patch("/:id/reject", authMiddleware,checkHouseholdMembership, rejectCashSettlement);
router.get(
  "/pending-requests",
  authMiddleware,
  checkHouseholdMembership,
  getPendingCashRequests
);

module.exports=router;