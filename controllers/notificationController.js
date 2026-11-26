const mongoose = require('mongoose');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { sendTestEmail } = require('../services/emailService');
const { sendTestSMS } = require('../services/smsService');

/**
 * Helper to query notification by _id or custom id
 */
const findNotificationById = async (id) => {
  if (mongoose.Types.ObjectId.isValid(id)) {
    const doc = await Notification.findById(id);
    if (doc) return doc;
  }
  return await Notification.findOne({ _id: id });
};

/**
 * @desc    Get all notifications
 * @route   GET /api/notifications
 * @access  Public / Private
 */
exports.getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find().sort({ createdAt: -1 }).limit(100);
    res.status(200).json({
      success: true,
      count: notifications.length,
      data: notifications,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Mark a specific notification as read
 * @route   PATCH /api/notifications/:id/read
 * @access  Public / Private
 */
exports.markNotificationRead = async (req, res, next) => {
  try {
    const notif = await findNotificationById(req.params.id);
    if (!notif) {
      return res.status(404).json({ success: false, error: 'Notification not found' });
    }

    notif.isRead = true;
    await notif.save();

    res.status(200).json({
      success: true,
      data: notif,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Mark all notifications as read
 * @route   PATCH /api/notifications/read-all
 * @access  Public / Private
 */
exports.markAllNotificationsRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ isRead: false }, { isRead: true });
    const all = await Notification.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: 'All notifications marked as read',
      data: all,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Simulate/dispatch a test alert notification (Email / SMS)
 * @route   POST /api/notifications/test
 * @access  Public / Private
 */
exports.sendTestNotification = async (req, res, next) => {
  try {
    const { channel = 'email' } = req.body;
    const user = await User.findOne({}) || {
      email: 'akshaiya.fintech@example.com',
      phone: '9876543210',
    };

    const deliveryStatus = {
      email: 'skipped',
      sms: 'skipped',
    };

    if (channel === 'email' || channel === 'both') {
      const emailRes = await sendTestEmail({ to: user.email });
      deliveryStatus.email = emailRes.success ? 'sent' : 'failed';
    }

    if (channel === 'sms' || channel === 'both') {
      const smsRes = await sendTestSMS({ to: user.phone });
      deliveryStatus.sms = smsRes.success ? 'sent' : 'failed';
    }

    const newNotification = await Notification.create({
      alertId: null,
      title: 'Test Notification Delivered!',
      message: `Your ${channel.toUpperCase()} alerts are configured properly for Gold & Silver Tracker India.`,
      metal: 'gold',
      purity: '24K',
      condition: 'test',
      currentPrice: 8050,
      targetPrice: 8050,
      unit: 'per_gram',
      channels: channel === 'both' ? ['email', 'sms'] : [channel],
      deliveryStatus,
      isRead: false,
      user: user._id || null,
    });

    res.status(200).json({
      success: true,
      notification: newNotification,
    });
  } catch (err) {
    next(err);
  }
};
