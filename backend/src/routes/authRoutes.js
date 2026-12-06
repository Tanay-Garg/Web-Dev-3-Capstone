const router = require('express').Router();
const { authenticate } = require('../middlewares/authenticate');
const { syncSession, getMe } = require('../controllers/authController');

router.post('/sync', authenticate, syncSession);
router.get('/me', authenticate, getMe);

module.exports = router;
