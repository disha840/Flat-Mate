const permissions = require("../utils/userPermissions");

const checkPermission = (requiredPermission) => {

  return (req, res, next) => {

    try {

      const role = req.membership.role;
      console.log("role",role)

      const rolePermissions = permissions[role] || [];

      const hasPermission = rolePermissions.includes(
        requiredPermission
      );

      if (!hasPermission) {
        return res.status(403).json({
          success: false,
          message: "You don't have permission to perform this action",
        });
      }

      next();

    } catch (error) {

      return res.status(500).json({
        success: false,
        message: error.message,
      });

    }

  };

};

module.exports = checkPermission;