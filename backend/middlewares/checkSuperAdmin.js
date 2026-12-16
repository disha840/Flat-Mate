
const checkSuperAdmin = (req, res, next) => {
  try {
    const user = req.user;

    if (!user || user.platformRole !== "superadmin") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Superadmin only.",
      });
    }

    next();

  } catch (error) {
    console.error("Check Superadmin Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = checkSuperAdmin;
