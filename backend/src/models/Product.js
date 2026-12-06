const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
  category: { type: String, required: true, trim: true, index: true },
  description: { type: String, required: true, trim: true, maxlength: 500 },
  price: { type: Number, required: true, min: 0 },
  compareAtPrice: { type: Number, min: 0, default: null },
  image: { type: String, required: true, trim: true },
  imageAlt: { type: String, trim: true, default: '' },
  stock: { type: Number, default: 0, min: 0 },
  rating: { type: Number, min: 0, max: 5, default: 4.6 },
  reviewCount: { type: Number, min: 0, default: 0 },
  featured: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  badges: [{ type: String, trim: true, maxlength: 28 }]
}, { timestamps: true });

productSchema.index({ name: 'text', description: 'text', category: 'text' });

module.exports = mongoose.model('Product', productSchema);
