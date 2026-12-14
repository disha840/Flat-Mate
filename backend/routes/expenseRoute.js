const express=require("express");
const router=express.Router();
const authMiddleware=require("../middlewares/auth")
const {
  createExpense,
  getExpenses,
  getHouseholdMembers,
} = require("../controllers/expenseController");
router.post("/create-expense",authMiddleware,createExpense)
router.get("/get-expenses",authMiddleware,getExpenses)
router.get("/gethousehole-members",authMiddleware,getHouseholdMembers)

module.exports=router