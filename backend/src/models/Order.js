const mongoose = require('mongoose');

const lineItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  image: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1, max: 20 },
  price: { type: Number, required: true, min: 0 }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  items: { type: [lineItemSchema], validate: [(items) => items.length > 0, 'An order needs at least one product.'] },
  subtotal: { type: Number, required: true, min: 0 },
  deliveryFee: { type: Number, default: 0, min: 0 },
  total: { type: Number, required: true, min: 0 },
  shippingAddress: {
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    addressLine: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    postalCode: { type: String, required: true, trim: true }
  },
  paymentMethod: { type: String, enum: ['Cash on Delivery', 'Demo Card'], default: 'Cash on Delivery' },
  status: { type: String, enum: ['Placed', 'Processing', 'Packed', 'Out for delivery', 'Delivered', 'Cancelled'], default: 'Placed' },
  note: { type: String, trim: true, maxlength: 300, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
