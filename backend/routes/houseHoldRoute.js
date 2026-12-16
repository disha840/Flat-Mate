const express = require("express");
const router=express.Router();
const authMiddleware=require("../middlewares/auth")
const checkSuperAdmin=require("../middlewares/checkSuperAdmin")

const checkHouseholdMembership=require("../middlewares/houseHoldModdleware")
const checkPermission=require("../middlewares/permissionMiddleware")

const {createHousehold,joinHousehold,getMyHouseholds,enterHousehold,getCurrentHousehold,exitHousehold,getHouseholdMembers,getAllHouseholds,
  getHouseholdById,
  updateHousehold,
  deleteHousehold,
  searchHouseholds,
   deleteadminHousehold}=require("../controllers/houseHoldController")


router.post("/create",authMiddleware,createHousehold)
router.post("/join",authMiddleware,  joinHousehold);
router.get("/my-households", authMiddleware, getMyHouseholds);
router.post("/enter/:householdId",authMiddleware,enterHousehold);
router.get("/get-current-household",authMiddleware,getCurrentHousehold);
router.post("/exit", authMiddleware, exitHousehold);
router.get("/members", authMiddleware,checkHouseholdMembership,checkPermission("members:view"), getHouseholdMembers);

router.delete("/delete-household",authMiddleware,checkHouseholdMembership,checkPermission("household:remove"),deleteadminHousehold);

router.get("/get-all-house",authMiddleware,checkSuperAdmin, getAllHouseholds);
router.get("/search-house",authMiddleware,checkSuperAdmin, searchHouseholds);
router.get("/getbyid/:id",authMiddleware,checkSuperAdmin, getHouseholdById);
router.put("/updatehouse/:id",authMiddleware,checkSuperAdmin, updateHousehold);
router.delete("/deletehouse/:id",authMiddleware,checkSuperAdmin, deleteHousehold);
module.exports=router;