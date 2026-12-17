
const User = require("../models/usermodel")
const crypto = require("crypto");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const sendEmail = require("../utils/mail");
const { OAuth2Client } = require("google-auth-library");

const googleClient = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID
);


const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Check password length
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    // Check existing email
    const existingUser = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
    });

    // Generate JWT Token
    const token = jwt.sign(
      { id: user._id ,
        email:user.email,
        platformRole: user.platformRole
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Set HttpOnly Cookie
     res.cookie("token", token, {
      httpOnly: true,
      secure: false, // localhost
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

   
    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          platformRole: user.platformRole,
        },
      },
    });

  } catch (error) {
    console.log("Register Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check required fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // Find user by email
    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Check account status
    if (user.accountStatus === "suspended") {
      return res.status(403).json({
        success: false,
        message: user.suspendedReason || "Your account is suspended",
      });
    }

    // Compare password
    const isPasswordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user._id ,
        email:user.email,
        platformRole: user.platformRole

      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Update last login
    user.lastLoginAt = new Date();
    await user.save();

    // Set HttpOnly Cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: false, // localhost
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        platformRole: user.platformRole,
      },
    });

  } catch (error) {
    console.log("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



const googleLogin = async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({
        success: false,
        message: "Google credential is required",
      });
    }

    // Verify Google ID Token
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    const {
      sub: googleId,
      email,
      name,
      email_verified,
      picture,
    } = payload;

    if (!email || !email_verified) {
      return res.status(401).json({
        success: false,
        message: "Google email is not verified",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // First search using Google ID
    let user = await User.findOne({ googleId });

    // If Google ID is not linked, search by email
    if (!user) {
      user = await User.findOne({
        email: normalizedEmail,
      });

      if (user) {
        // Don't overwrite another Google account link
        if (user.googleId && user.googleId !== googleId) {
          return res.status(409).json({
            success: false,
            message: "This email is linked to another Google account",
          });
        }

        // Link Google account to existing user
        user.googleId = googleId;

        if (!user.avatar && picture) {
          user.avatar = picture;
        }
      } else {
        // Create new Google user
        user = new User({
          name: name || "Google User",
          email: normalizedEmail,
          googleId,
          avatar: picture || "",
          platformRole: "user",
          accountStatus: "active",
        });
      }
    }

    // Check account status
    if (user.accountStatus === "suspended") {
      return res.status(403).json({
        success: false,
        message: user.suspendedReason || "Your account is suspended",
      });
    }

    // Update last login
    user.lastLoginAt = new Date();

    await user.save();

    // Generate JWT with actual database role
    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        platformRole: user.platformRole,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Set HttpOnly Cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: false, // localhost
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Google login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        platformRole: user.platformRole,
      },
    });

  } catch (error) {
    console.log("Google Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Google login failed",
    });
  }
};




const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Generate 6 digit OTP
    const otp = crypto.randomInt(100000, 1000000).toString();

    // Hash OTP before saving in database
    const hashedOTP = crypto
      .createHash("sha256")
      .update(otp)
      .digest("hex");

    // Save OTP in database
    user.resetPasswordOTP = hashedOTP;
    user.resetPasswordOTPExpires = new Date(
      Date.now() + 5 * 60 * 1000
    );
    user.isResetOTPVerified = false;

    await user.save();

    // Send OTP through email
    await sendEmail(
      user.email,
      "FlatMate Password Reset OTP",
      `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>Hello ${user.name},</h2>

          <p>We received a request to reset your FlatMate password.</p>

          <p>Your password reset OTP is:</p>

          <h1 style="
            color: #176B50;
            letter-spacing: 8px;
            font-size: 32px;
          ">
            ${otp}
          </h1>

          <p>This OTP is valid for 5 minutes.</p>

          <p>If you did not request a password reset, please ignore this email.</p>

          <br />

          <p>Regards,<br/>FlatMate Team</p>
        </div>
      `
    );


    return res.status(200).json({
      success: true,
      message: "OTP sent successfully to your email",
    });

  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};


const resetPassword = async (req, res) => {
  try {
    const { email, newPassword, confirmPassword } = req.body;

    if (!email || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Please enter all fields",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    // Find user with verified OTP
    const user = await User.findOne({
      email,
      isResetOTPVerified: true,
      resetPasswordOTP: { $ne: null },
      resetPasswordOTPExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "OTP verification expired. Please verify OTP again.",
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    user.password = hashedPassword;

    // Delete OTP after successful password reset
    user.resetPasswordOTP = null;
    user.resetPasswordOTPExpires = null;
    user.isResetOTPVerified = false;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully. Please login.",
    });

  } catch (error) {
    console.log("Reset Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};



const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Check whether OTP exists
    if (!user.resetPasswordOTP) {
      return res.status(400).json({
        success: false,
        message: "OTP not found. Please request a new OTP",
      });
    }

    // Check OTP expiry
    if (user.resetPasswordOTPExpires < Date.now()) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new OTP",
      });
    }

    // Hash entered OTP
    const hashedOTP = crypto
      .createHash("sha256")
      .update(otp)
      .digest("hex");

    // Compare OTP
    if (hashedOTP !== user.resetPasswordOTP) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    // Mark OTP as verified
    user.isResetOTPVerified = true;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully",
    });

  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};
const checkAuth = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User authenticated successfully",
      user,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const logoutUser = async (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: false, // localhost
      sameSite: "lax",
    });

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });

  } catch (error) {
    console.log("Logout Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = { registerUser,loginUser,forgotPassword,verifyOTP,resetPassword,checkAuth,logoutUser,googleLogin};
