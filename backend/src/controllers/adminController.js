const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const User = require('../models/User');
const { asyncHandler } = require('../utils/asyncHandler');

const getDashboard = asyncHandler(async (_req, res) => {
  const [productCount, categoryCount, customerCount, orders, revenue] = await Promise.all([
    Product.countDocuments(),
    Category.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    Order.countDocuments(),
    Order.aggregate([{ $match: { status: { $ne: 'Cancelled' } } }, { $group: { _id: null, total: { $sum: '$total' } } }])
  ]);
  res.json({
    productCount,
    categoryCount,
    customerCount,
    orders,
    revenue: revenue[0]?.total || 0
  });
});

module.exports = { getDashboard };
