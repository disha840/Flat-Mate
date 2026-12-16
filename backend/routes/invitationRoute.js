const express=require("express");
const router=express.Router();
const authMiddleware=require("../middlewares/auth")
const checkHouseholdMembership=require("../middlewares/houseHoldModdleware")
const checkPermission=require("../middlewares/permissionMiddleware")
const { sendHouseholdInvitation, verifyInvitation,acceptInvitation}=require("../controllers/invitationController")

router.post(
  "/invitation-send",
  authMiddleware,
  checkHouseholdMembership,
  checkPermission("members:add"),
  sendHouseholdInvitation
);

router.get(
  "/verify/:token",
  verifyInvitation
);

router.post("/accept", authMiddleware, acceptInvitation);


module.exports=router;