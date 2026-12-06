const Product = require('../models/Product');
const { asyncHandler } = require('../utils/asyncHandler');
const { AppError } = require('../utils/appError');
const { slugify } = require('../utils/slugify');

function validPayload(body) {
  const name = String(body.name || '').trim();
  const category = String(body.category || '').trim();
  const description = String(body.description || '').trim();
  const price = Number(body.price);
  if (name.length < 2 || category.length < 2 || description.length < 8 || !Number.isFinite(price) || price < 0) throw new AppError('Add a product name, category, description and valid price.', 400);
  return { ...body, name, category, description, price };
}

const getProducts = asyncHandler(async (req, res) => {
  const { q = '', category, sort = 'featured', featured } = req.query;
  const filter = { isActive: req.query.includeInactive === 'true' ? { $in: [true, false] } : true };
  if (category && category !== 'All') filter.category = category;
  if (featured === 'true') filter.featured = true;
  if (q) filter.$text = { $search: String(q).slice(0, 80) };
  const sortMap = { 'price-low': { price: 1 }, 'price-high': { price: -1 }, newest: { createdAt: -1 }, featured: { featured: -1, rating: -1, createdAt: -1 } };
  const products = await Product.find(filter).sort(sortMap[sort] || sortMap.featured);
  res.json(products);
});

const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) throw new AppError('Product not found.', 404);
  res.json(product);
});

const createProduct = asyncHandler(async (req, res) => {
  const payload = validPayload(req.body);
  const product = await Product.create({
    ...payload,
    slug: slugify(payload.slug || payload.name),
    sku: String(payload.sku || `OSM-${Date.now().toString().slice(-6)}`).toUpperCase(),
    image: String(payload.image || '').trim(),
    imageAlt: String(payload.imageAlt || payload.name).trim(),
    stock: Math.max(0, Math.floor(Number(payload.stock) || 0)),
    compareAtPrice: Number(payload.compareAtPrice) || null,
    featured: Boolean(payload.featured),
    isActive: payload.isActive !== false,
    badges: Array.isArray(payload.badges) ? payload.badges : []
  });
  res.status(201).json(product);
});

const updateProduct = asyncHandler(async (req, res) => {
  const existing = await Product.findById(req.params.productId);
  if (!existing) throw new AppError('Product not found.', 404);
  const payload = validPayload({
    ...req.body,
    name: req.body.name ?? existing.name,
    category: req.body.category ?? existing.category,
    description: req.body.description ?? existing.description,
    price: req.body.price ?? existing.price
  });
  if (payload.name && !payload.slug) payload.slug = slugify(payload.name);
  const product = await Product.findByIdAndUpdate(req.params.productId, payload, { new: true, runValidators: true });
  res.json(product);
});

const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.productId);
  if (!product) throw new AppError('Product not found.', 404);
  res.json({ message: 'Product deleted.' });
});

module.exports = { getProducts, getProduct, createProduct, updateProduct, deleteProduct };
