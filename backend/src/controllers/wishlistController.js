const User = require('../models/User');
const Product = require('../models/Product');
const { asyncHandler } = require('../utils/asyncHandler');
const { AppError } = require('../utils/appError');

const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('wishlist');
  res.json(user.wishlist.filter(Boolean));
});

const toggleWishlist = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) throw new AppError('Product not found.', 404);
  const user = await User.findById(req.user._id);
  const saved = user.wishlist.some((id) => id.equals(product._id));
  user.wishlist = saved ? user.wishlist.filter((id) => !id.equals(product._id)) : [...user.wishlist, product._id];
  await user.save();
  const updated = await User.findById(user._id).populate('wishlist');
  res.json({ saved: !saved, wishlist: updated.wishlist });
});

module.exports = { getWishlist, toggleWishlist };
