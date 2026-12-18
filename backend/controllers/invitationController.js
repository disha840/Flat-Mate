
const crypto = require("crypto");

const User = require("../models/usermodel");
const Household = require("../models/Household");
const Membership = require("../models/Membership");
const HouseholdInvitation = require("../models/Invitation");

const sendEmail = require("../utils/mail");


const sendHouseholdInvitation = async (req, res) => {
  let invitation;

  try {
    const { name, email } = req.body;

    // 1. Validate input
    if (!name || !email || !name.trim() || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Member name and email are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedName = name.trim();

    // 2. Get logged-in admin
    const admin = await User.findById(req.user.id);

    if (!admin || !admin.lastActiveHousehold) {
      return res.status(400).json({
        success: false,
        message: "No active household selected",
      });
    }

    const householdId = admin.lastActiveHousehold;

    // 3. Verify admin membership
    const adminMembership = await Membership.findOne({
      user: admin._id,
      household: householdId,
      role: "admin",
      status: "active",
    });

    if (!adminMembership) {
      return res.status(403).json({
        success: false,
        message: "Only household admin can invite members",
      });
    }

    // 4. Check household
    const household = await Household.findOne({
      _id: householdId,
      status: "active",
    });

    if (!household) {
      return res.status(404).json({
        success: false,
        message: "Household not found or inactive",
      });
    }

    // 5. Check existing user membership
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      const existingMembership = await Membership.findOne({
        user: existingUser._id,
        household: householdId,
        status: "active",
      });

      if (existingMembership) {
        return res.status(400).json({
          success: false,
          message: "This user is already a household member",
        });
      }
    }

    // 6. Check pending invitation
    const existingInvitation = await HouseholdInvitation.findOne({
      household: householdId,
      email: normalizedEmail,
      status: "pending",
      expiresAt: { $gt: new Date() },
    });

    if (existingInvitation) {
      return res.status(400).json({
        success: false,
        message: "An invitation has already been sent to this email",
      });
    }

    // 7. Generate secure token
    const token = crypto.randomBytes(32).toString("hex");

    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const expiresAt = new Date(
      Date.now() + 48 * 60 * 60 * 1000
    );

    // 8. Save invitation in MongoDB
    invitation = await HouseholdInvitation.create({
      household: householdId,
      name: normalizedName,
      email: normalizedEmail,
      invitedBy: admin._id,
      tokenHash,
      expiresAt,
    });

    // 9. Create invitation link
    const invitationLink =
      `${process.env.CLIENT_URL}/invitations/accept/${token}`;

    // 10. Prepare email HTML
    const html = `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>You are invited to join ${household.name}!</h2>

        <p>Hello ${normalizedName},</p>

        <p>
          ${admin.name} has invited you to join their household
          on FlatMate.
        </p>

        <p>Click the button below to accept your invitation.</p>

        <a
          href="${invitationLink}"
          style="
            display: inline-block;
            padding: 12px 24px;
            background-color: #176B50;
            color: white;
            text-decoration: none;
            border-radius: 8px;
          "
        >
          Accept Invitation
        </a>

        <p>This invitation will expire in 48 hours.</p>

        <p>
          If you were not expecting this invitation,
          you can ignore this email.
        </p>

        <p>Thanks,<br/>FlatMate Team</p>
      </div>
    `;

    // 11. Send email directly using Gmail API
    await sendEmail(
      normalizedEmail,
      `Invitation to join ${household.name} on FlatMate`,
      html
    );

    // 12. Return success response
    return res.status(201).json({
      success: true,
      message: "Invitation sent successfully",
    });

  } catch (error) {
    console.log("SEND HOUSEHOLD INVITATION ERROR:");
  console.log("Message:", error.message);
  console.log("Stack:", error.stack);
  console.log("Google API Error:", error.response?.data);

  if (invitation) {
    try {
      await HouseholdInvitation.findByIdAndDelete(invitation._id);
    } catch (deleteError) {
      console.log("Invitation cleanup error:", deleteError.message);
    }
  }

  return res.status(500).json({
    success: false,
    message: "Unable to send invitation",
    error: error.message,
  });
  }
};




const verifyInvitation = async (req, res) => {
  try {
    const { token } = req.params;

    // 1. Validate token
    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Invitation token is required",
      });
    }

    // 2. Hash received token
    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // 3. Find invitation using hashed token
    const invitation = await HouseholdInvitation.findOne({
      tokenHash,
    }).populate("household", "name status");

    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: "Invalid invitation link",
      });
    }

    // 4. Check invitation status
    if (invitation.status === "accepted") {
      return res.status(400).json({
        success: false,
        message: "This invitation has already been accepted",
      });
    }

    if (invitation.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "This invitation has been cancelled",
      });
    }

    if (invitation.status === "expired" || invitation.expiresAt <= new Date()) {
      if (invitation.status !== "expired") {
        invitation.status = "expired";
        await invitation.save();
      }

      return res.status(400).json({
        success: false,
        message: "This invitation has expired",
      });
    }

    // 5. Check household status
    if (!invitation.household || invitation.household.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "This household is no longer active",
      });
    }

    // 6. Return invitation details
    return res.status(200).json({
      success: true,
      message: "Invitation verified successfully",

      invitation: {
        name: invitation.name,
        email: invitation.email,
        householdName: invitation.household.name,
        expiresAt: invitation.expiresAt,
      },
    });

  } catch (error) {
    console.log("Verify invitation error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify invitation",
    });
  }
};


const acceptInvitation = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Invitation token is required.",
      });
    }

    // 1. Logged-in user find karo
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // 2. Invitation token hash karo
    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // 3. Invitation find karo
    const invitation = await HouseholdInvitation.findOne({
      tokenHash,
    }).populate("household");

    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: "Invalid invitation.",
      });
    }

    // 4. Email verification (IMPORTANT)
    if (
      user.email.trim().toLowerCase() !==
      invitation.email.trim().toLowerCase()
    ) {
      return res.status(403).json({
        success: false,
        message: "Please login using the invited email address.",
      });
    }

    // 5. Invitation status check
    if (invitation.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This invitation is no longer valid.",
      });
    }

    if (invitation.expiresAt <= new Date()) {
      invitation.status = "expired";
      await invitation.save();

      return res.status(400).json({
        success: false,
        message: "Invitation has expired.",
      });
    }

    if (!invitation.household || invitation.household.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "This household is no longer active.",
      });
    }

    // 6. Existing membership check
    const existingMembership = await Membership.findOne({
      user: user._id,
      household: invitation.household._id,
      status: "active",
    });

    if (existingMembership) {
      return res.status(400).json({
        success: false,
        message: "You are already a member of this household.",
      });
    }

    // 7. Membership create karo
    await Membership.create({
      user: user._id,
      household: invitation.household._id,
      role: "member",
      status: "active",
      joinedAt: new Date(),
    });

    // 8. Invitation accepted mark karo
    invitation.status = "accepted";
    await invitation.save();

    // 9. Current household update karo
    user.lastActiveHousehold = invitation.household._id;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Invitation accepted successfully!",
    });

  } catch (error) {
    console.log("Accept invitation error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to accept invitation.",
    });
  }
};






const removeHouseholdMember = async (req, res) => {
  try {
    // 1. Validate member ID
    const { memberId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID",
      });
    }

    // 2. Get logged-in admin
    const admin = await User.findById(req.user.id);

    if (!admin || !admin.lastActiveHousehold) {
      return res.status(400).json({
        success: false,
        message: "No active household selected",
      });
    }

    const householdId = admin.lastActiveHousehold;

    // 3. Verify admin's active membership
    const adminMembership = await Membership.findOne({
      user: admin._id,
      household: householdId,
      role: "admin",
      status: "active",
    });

    if (!adminMembership) {
      return res.status(403).json({
        success: false,
        message: "Only household admin can remove members",
      });
    }

    // 4. Check household
    const household = await Household.findOne({
      _id: householdId,
      status: "active",
    });

    if (!household) {
      return res.status(404).json({
        success: false,
        message: "Household not found or inactive",
      });
    }

    // 5. Admin cannot remove themselves
    if (admin._id.toString() === memberId) {
      return res.status(400).json({
        success: false,
        message: "You cannot remove yourself from the household",
      });
    }

    // 6. Find target member's active membership
    const memberMembership = await Membership.findOne({
      user: memberId,
      household: householdId,
      status: "active",
    });

    if (!memberMembership) {
      return res.status(404).json({
        success: false,
        message: "Active household member not found",
      });
    }

    // 7. Protect household owner
    if (household.owner.toString() === memberId) {
      return res.status(403).json({
        success: false,
        message: "Household owner cannot be removed",
      });
    }

    // 8. Do not allow removing another admin
    if (memberMembership.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "You cannot remove another household admin",
      });
    }

    // 9. Mark membership as removed
    memberMembership.status = "removed";
    memberMembership.removedBy = admin._id;
    memberMembership.leftAt = new Date();

    await memberMembership.save();

    // 10. Update user's active household if it was the removed household
    const removedUser = await User.findById(memberId);

    if (
      removedUser &&
      removedUser.lastActiveHousehold?.toString() === householdId.toString()
    ) {
      // Find another active household membership
      const anotherMembership = await Membership.findOne({
        user: memberId,
        status: "active",
        household: { $ne: householdId },
      }).sort({ joinedAt: -1 });

      removedUser.lastActiveHousehold =
        anotherMembership?.household || null;

      await removedUser.save();
    }

    return res.status(200).json({
      success: true,
      message: `${removedUser?.name || "Member"} has been removed from the household`,
      removedMember: {
        userId: memberId,
        householdId,
        status: "removed",
        removedBy: admin._id,
        leftAt: memberMembership.leftAt,
      },
    });
  } catch (error) {
    console.error("Remove household member error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to remove household member",
    });
  }
};




module.exports = { sendHouseholdInvitation,verifyInvitation,acceptInvitation ,removeHouseholdMember};
