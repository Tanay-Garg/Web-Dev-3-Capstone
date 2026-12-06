const router = require('express').Router();
const { getWishlist, toggleWishlist } = require('../controllers/wishlistController');
const { authenticate } = require('../middlewares/authenticate');

router.use(authenticate);
router.get('/', getWishlist);
router.post('/:productId', toggleWishlist);

module.exports = router;
