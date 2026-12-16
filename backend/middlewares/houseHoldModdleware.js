const Membership = require("../models/Membership");
const User = require("../models/usermodel");

const checkHouseholdMembership = async (req, res, next) => {
  try {
    // Get logged-in user
    const user = await User.findById(req.user.id);
    console.log("hello")

    if (!user || !user.lastActiveHousehold) {
      return res.status(400).json({
        success: false,
        message: "No active household selected",
      });
    }

    const householdId = user.lastActiveHousehold;

    // Check membership
    const membership = await Membership.findOne({
      user: req.user.id,
      household: householdId,
      status: "active",
    });

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: "You are not an active member of this household",
      });
    }
    console.log("membershie",membership)

    req.membership = membership;
    req.householdId = householdId;

    next();

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = checkHouseholdMembership;