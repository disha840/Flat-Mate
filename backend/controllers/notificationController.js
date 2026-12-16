
const Notification = require("../models/Notifications");
const User=require("../models/usermodel")

// GET NOTIFICATIONS
const getNotifications = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select("lastActiveHousehold");

    if (!user || !user.lastActiveHousehold) {
      return res.status(200).json({
        success: true,
        notifications: [],
        unreadCount: 0,
      });
    }

    const householdId = user.lastActiveHousehold;

    const notifications = await Notification.find({
      recipient: req.user.id,
      household: householdId,
    })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("household", "name");

    const unreadCount = await Notification.countDocuments({
      recipient: req.user.id,
      household: householdId,
      isRead: false,
    });

    return res.status(200).json({
      success: true,
      notifications,
      unreadCount,
    });

  } catch (error) {
    console.error("Get Notifications:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch notifications",
    });
  }
};

// MARK NOTIFICATION AS READ
const markNotificationAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        recipient: req.user.id,
      },
      {
        $set: { isRead: true },
      },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Notification marked as read",
      notification,
    });

  } catch (error) {
    console.error("Mark Notification Read:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update notification",
    });
  }
};

module.exports = {
  getNotifications,
  markNotificationAsRead,
};
