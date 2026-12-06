const Category = require('../models/Category');
const Product = require('../models/Product');
const { asyncHandler } = require('../utils/asyncHandler');
const { AppError } = require('../utils/appError');
const { slugify } = require('../utils/slugify');

const getCategories = asyncHandler(async (req, res) => {
  const filter = req.query.all === 'true' ? {} : { active: true };
  res.json(await Category.find(filter).sort({ sortOrder: 1, name: 1 }));
});

const createCategory = asyncHandler(async (req, res) => {
  const name = String(req.body.name || '').trim();
  if (name.length < 2) throw new AppError('A category needs a name.', 400);
  const category = await Category.create({
    name,
    slug: slugify(req.body.slug || name),
    description: String(req.body.description || '').trim(),
    image: String(req.body.image || '').trim(),
    accent: String(req.body.accent || '#DDE9DD').trim(),
    active: req.body.active !== false,
    sortOrder: Number(req.body.sortOrder) || 0
  });
  res.status(201).json(category);
});

const updateCategory = asyncHandler(async (req, res) => {
  const updates = { ...req.body };
  if (updates.name && !updates.slug) updates.slug = slugify(updates.name);
  const category = await Category.findByIdAndUpdate(req.params.categoryId, updates, { new: true, runValidators: true });
  if (!category) throw new AppError('Category not found.', 404);
  res.json(category);
});

const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.categoryId);
  if (!category) throw new AppError('Category not found.', 404);
  const productCount = await Product.countDocuments({ category: category.name });
  if (productCount) throw new AppError(`Move or remove the ${productCount} product(s) in ${category.name} before deleting this category.`, 409);
  await category.deleteOne();
  res.json({ message: 'Category deleted.' });
});

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
