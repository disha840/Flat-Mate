const express = require("express");
const router=express.Router();
const authMiddleware=require("../middlewares/auth")
const {createHousehold,joinHousehold,getMyHouseholds,enterHousehold,getCurrentHousehold,exitHousehold,getHouseholdMembers}=require("../controllers/houseHoldController")
router.post("/create",authMiddleware,createHousehold)
router.post("/join",authMiddleware,  joinHousehold);
router.get("/my-households", authMiddleware, getMyHouseholds);
router.post("/enter/:householdId",authMiddleware,enterHousehold);
router.get("/get-current-household",authMiddleware,getCurrentHousehold);
router.post("/exit", authMiddleware, exitHousehold);
router.get("/members", authMiddleware, getHouseholdMembers);
module.exports=router;