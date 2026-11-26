const mongoose = require('mongoose');
const Alert = require('../models/Alert');

/**
 * Helper to query alert by MongoDB _id or custom id
 */
const findAlertById = async (id) => {
  if (mongoose.Types.ObjectId.isValid(id)) {
    const doc = await Alert.findById(id);
    if (doc) return doc;
  }
  return await Alert.findOne({ _id: id });
};

/**
 * @desc    Get all price alerts
 * @route   GET /api/alerts
 * @access  Public / Private
 */
exports.getAlerts = async (req, res, next) => {
  try {
    const alerts = await Alert.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: alerts.length,
      data: alerts,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Create a new price alert
 * @route   POST /api/alerts
 * @access  Public / Private
 */
exports.createAlert = async (req, res, next) => {
  try {
    const { metal, purity, condition, targetPrice, unit, channels } = req.body;

    const alert = await Alert.create({
      metal: metal || 'gold',
      purity: purity || (metal === 'silver' ? 'silver' : '24K'),
      condition: condition || 'below',
      targetPrice: Number(targetPrice),
      unit: unit || 'per_gram',
      channels: channels && channels.length > 0 ? channels : ['email'],
      isActive: true,
      status: 'active',
      user: req.user?._id || null,
    });

    res.status(201).json({
      success: true,
      data: alert,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update alert
 * @route   PUT /api/alerts/:id
 * @access  Public / Private
 */
exports.updateAlert = async (req, res, next) => {
  try {
    const alert = await findAlertById(req.params.id);
    if (!alert) {
      return res.status(404).json({ success: false, error: 'Alert not found' });
    }

    const updated = await Alert.findByIdAndUpdate(alert._id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Toggle alert status (active/disabled)
 * @route   PATCH /api/alerts/:id/toggle
 * @access  Public / Private
 */
exports.toggleAlert = async (req, res, next) => {
  try {
    const alert = await findAlertById(req.params.id);
    if (!alert) {
      return res.status(404).json({ success: false, error: 'Alert not found' });
    }

    alert.isActive = !alert.isActive;
    alert.status = alert.isActive ? 'active' : 'disabled';
    await alert.save();

    res.status(200).json({
      success: true,
      data: alert,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Reactivate a triggered alert
 * @route   PATCH /api/alerts/:id/reactivate
 * @access  Public / Private
 */
exports.reactivateAlert = async (req, res, next) => {
  try {
    const alert = await findAlertById(req.params.id);
    if (!alert) {
      return res.status(404).json({ success: false, error: 'Alert not found' });
    }

    alert.isActive = true;
    alert.status = 'active';
    alert.lastTriggeredAt = null;
    await alert.save();

    res.status(200).json({
      success: true,
      data: alert,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete alert
 * @route   DELETE /api/alerts/:id
 * @access  Public / Private
 */
exports.deleteAlert = async (req, res, next) => {
  try {
    const alert = await findAlertById(req.params.id);
    if (!alert) {
      return res.status(404).json({ success: false, error: 'Alert not found' });
    }

    await Alert.findByIdAndDelete(alert._id);

    res.status(200).json({
      success: true,
      message: 'Alert successfully deleted',
    });
  } catch (err) {
    next(err);
  }
};
