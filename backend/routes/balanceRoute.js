const express=require("express");
const router=express.Router();
const authMiddleware = require("../middlewares/auth");

const {
  getHouseholdBalances,
} = require("../controllers/balanceController");

router.get("/get-balance", authMiddleware, getHouseholdBalances);

module.exports=router;