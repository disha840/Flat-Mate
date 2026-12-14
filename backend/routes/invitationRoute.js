const express=require("express");
const router=express.Router();
const authMiddleware=require("../middlewares/auth")
const { sendHouseholdInvitation, verifyInvitation,acceptInvitation}=require("../controllers/invitationController")
router.post(
  "/invitation-send",
  authMiddleware,
  sendHouseholdInvitation
);

router.get(
  "/verify/:token",
  verifyInvitation
);

router.post("/accept", authMiddleware, acceptInvitation);
module.exports=router;