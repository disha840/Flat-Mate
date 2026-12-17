const express=require("express");
const router=express.Router();
const authMiddleware=require("../middlewares/auth")
const checkHouseholdMembership=require("../middlewares/houseHoldModdleware")
const checkPermission=require("../middlewares/permissionMiddleware")
const {
  createExpense,
  getExpenses,
  getHouseholdMembers,deleteExpense
} = require("../controllers/expenseController");


router.post("/create-expense",authMiddleware,checkHouseholdMembership,checkPermission("expense:create"),createExpense)
router.get("/get-expenses",authMiddleware,checkHouseholdMembership,checkPermission("expense:view"),getExpenses)
router.get("/gethousehole-members",authMiddleware,checkHouseholdMembership,checkPermission("expense:view"),getHouseholdMembers)

router.delete(
  "/delete-expense/:id",
  authMiddleware,checkHouseholdMembership,checkPermission("expense:delete"),
  deleteExpense
);

module.exports=router