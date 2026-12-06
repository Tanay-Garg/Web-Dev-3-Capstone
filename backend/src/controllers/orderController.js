const Order = require('../models/Order');
const Product = require('../models/Product');
const Notification = require('../models/Notification');
const { asyncHandler } = require('../utils/asyncHandler');
const { AppError } = require('../utils/appError');
const { sendOrderUpdateEmail } = require('../services/mailer');

const allowedStatuses = ['Placed', 'Processing', 'Packed', 'Out for delivery', 'Delivered', 'Cancelled'];

const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod, note = '' } = req.body;
  if (!Array.isArray(items) || items.length < 1 || items.length > 30) throw new AppError('Your cart needs between 1 and 30 items.', 400);
  if (!shippingAddress?.fullName || !shippingAddress?.phone || !shippingAddress?.addressLine || !shippingAddress?.city || !shippingAddress?.postalCode) throw new AppError('Complete your delivery address before placing the order.', 400);

  let subtotal = 0;
  const lineItems = [];
  for (const line of items) {
    const quantity = Math.floor(Number(line.quantity));
    const product = await Product.findById(line.productId);
    if (!product || !product.isActive || quantity < 1 || quantity > 20) throw new AppError('One of the selected products is unavailable.', 400);
    if (product.stock < quantity) throw new AppError(`${product.name} has only ${product.stock} left in stock.`, 409);
    product.stock -= quantity;
    await product.save();
    subtotal += product.price * quantity;
    lineItems.push({ product: product._id, name: product.name, image: product.image, quantity, price: product.price });
  }

  const deliveryFee = subtotal >= 999 ? 0 : 79;
  const order = await Order.create({
    user: req.user._id,
    items: lineItems,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    shippingAddress,
    paymentMethod: paymentMethod === 'Demo Card' ? 'Demo Card' : 'Cash on Delivery',
    note: String(note).slice(0, 300)
  });
  const notification = await Notification.create({ user: req.user._id, title: 'Order placed', message: `Order #${String(order._id).slice(-6).toUpperCase()} is confirmed and being prepared.` });
  req.app.get('io')?.to(req.user.firebaseUid).emit('notification', notification);
  res.status(201).json(order);
});

const getOrders = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin' && req.query.all === 'true' ? {} : { user: req.user._id };
  const orders = await Order.find(filter).populate('user', 'name email').sort({ createdAt: -1 });
  res.json(orders);
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const status = String(req.body.status || '');
  if (!allowedStatuses.includes(status)) throw new AppError('Choose a valid order status.', 400);
  const order = await Order.findByIdAndUpdate(req.params.orderId, { status }, { new: true }).populate('user', 'name email');
  if (!order) throw new AppError('Order not found.', 404);
  const notification = await Notification.create({ user: order.user._id, title: 'Your order has an update', message: `Order #${String(order._id).slice(-6).toUpperCase()} is now ${status.toLowerCase()}.` });
  req.app.get('io')?.to(order.user.firebaseUid).emit('notification', notification);
  sendOrderUpdateEmail({ email: order.user.email, name: order.user.name, order }).catch((error) => console.error('Order email failed:', error.message));
  res.json(order);
});

module.exports = { createOrder, getOrders, updateOrderStatus };
