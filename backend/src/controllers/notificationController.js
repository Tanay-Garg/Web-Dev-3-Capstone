const Notification = require('../models/Notification');
const { asyncHandler } = require('../utils/asyncHandler');

const getNotifications = asyncHandler(async (req, res) => {
  res.json(await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(30));
});

const markNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  res.json({ message: 'Notifications marked as read.' });
});

module.exports = { getNotifications, markNotificationsRead };
