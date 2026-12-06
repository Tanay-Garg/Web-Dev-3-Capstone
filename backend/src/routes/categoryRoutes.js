const router = require('express').Router();
const { getCategories, createCategory, updateCategory, deleteCategory } = require('../controllers/categoryController');
const { authenticate, requireAdmin } = require('../middlewares/authenticate');

router.get('/', getCategories);
router.post('/', authenticate, requireAdmin, createCategory);
router.patch('/:categoryId', authenticate, requireAdmin, updateCategory);
router.delete('/:categoryId', authenticate, requireAdmin, deleteCategory);

module.exports = router;
