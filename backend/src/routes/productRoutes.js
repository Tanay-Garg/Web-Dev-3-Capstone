const router = require('express').Router();
const { getProducts, getProduct, createProduct, updateProduct, deleteProduct } = require('../controllers/productController');
const { authenticate, requireAdmin } = require('../middlewares/authenticate');

router.get('/', getProducts);
router.get('/:productId', getProduct);
router.post('/', authenticate, requireAdmin, createProduct);
router.patch('/:productId', authenticate, requireAdmin, updateProduct);
router.delete('/:productId', authenticate, requireAdmin, deleteProduct);

module.exports = router;
