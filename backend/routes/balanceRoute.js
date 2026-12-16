const express=require("express");
const router=express.Router();
const authMiddleware = require("../middlewares/auth");
const checkHouseholdMembership=require("../middlewares/houseHoldModdleware")
const checkPermission=require("../middlewares/permissionMiddleware")
const {
  getHouseholdBalances,
} = require("../controllers/balanceController");


router.get("/get-balance", authMiddleware,checkHouseholdMembership,checkPermission("balance:view"), getHouseholdBalances);

module.exports=router;