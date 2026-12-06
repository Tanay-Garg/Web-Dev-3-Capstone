const router = require('express').Router();
const { createOrder, getOrders, updateOrderStatus } = require('../controllers/orderController');
const { authenticate, requireAdmin } = require('../middlewares/authenticate');

router.use(authenticate);
router.get('/', getOrders);
router.post('/', createOrder);
router.patch('/:orderId/status', requireAdmin, updateOrderStatus);

module.exports = router;
