const express = require("express");
const router=express.Router()
const authMiddleware=require("../middlewares/auth")
const {registerUser,loginUser,forgotPassword,verifyOTP,resetPassword,checkAuth,logoutUser,googleLogin}=require("../controllers/userConroller")


router.post("/register", registerUser);
router.post("/login",loginUser);
router.post("/forgot-password",forgotPassword)
router.post("/verify-otp",verifyOTP)
router.post("/reset-password",resetPassword)
router.get("/check-auth", authMiddleware, checkAuth);
router.post("/logout",logoutUser)
router.post("/google-login", googleLogin);
module.exports=router;