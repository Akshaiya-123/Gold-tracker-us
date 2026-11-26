const express = require('express');
const router = express.Router();
const {
  getAlerts,
  createAlert,
  updateAlert,
  toggleAlert,
  reactivateAlert,
  deleteAlert,
} = require('../controllers/alertController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getAlerts)
  .post(createAlert);

router.route('/:id')
  .put(updateAlert)
  .delete(deleteAlert);

router.patch('/:id/toggle', toggleAlert);
router.patch('/:id/reactivate', reactivateAlert);

module.exports = router;
