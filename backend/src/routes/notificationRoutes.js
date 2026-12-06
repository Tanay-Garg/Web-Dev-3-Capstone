const router = require('express').Router();
const { getNotifications, markNotificationsRead } = require('../controllers/notificationController');
const { authenticate } = require('../middlewares/authenticate');

router.use(authenticate);
router.get('/', getNotifications);
router.patch('/read', markNotificationsRead);

module.exports = router;
