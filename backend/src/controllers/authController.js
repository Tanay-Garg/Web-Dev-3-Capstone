const User = require('../models/User');
const { asyncHandler } = require('../utils/asyncHandler');

function serializeUser(user) {
  return { id: user._id, name: user.name, email: user.email, role: user.role, wishlistCount: user.wishlist?.length || 0 };
}

const syncSession = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ user: serializeUser(user) });
});

const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ user: serializeUser(user) });
});

module.exports = { syncSession, getMe };
