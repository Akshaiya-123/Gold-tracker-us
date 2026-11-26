const User = require('../models/User');

/**
 * @desc    Get user profile and preferences
 * @route   GET /api/user/profile
 * @access  Public / Private
 */
exports.getUserProfile = async (req, res, next) => {
  try {
    let user = req.user;
    if (!user) {
      user = await User.findOne({});
    }

    if (!user) {
      return res.status(404).json({ success: false, error: 'User profile not found' });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update user profile information
 * @route   PUT /api/user/profile
 * @access  Public / Private
 */
exports.updateUserProfile = async (req, res, next) => {
  try {
    let user = req.user;
    if (!user) {
      user = await User.findOne({});
    }

    if (!user) {
      return res.status(404).json({ success: false, error: 'User profile not found' });
    }

    const { name, email, phone, avatarUrl } = req.body;
    if (name) user.name = name;
    if (email) user.email = email;
    if (phone) user.phone = phone;
    if (avatarUrl !== undefined) user.avatarUrl = avatarUrl;

    await user.save();

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update user notification and app preferences
 * @route   PUT /api/user/preferences
 * @access  Public / Private
 */
exports.updateUserPreferences = async (req, res, next) => {
  try {
    let user = req.user;
    if (!user) {
      user = await User.findOne({});
    }

    if (!user) {
      return res.status(404).json({ success: false, error: 'User profile not found' });
    }

    user.preferences = {
      ...user.preferences,
      ...req.body,
    };

    await user.save();

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (err) {
    next(err);
  }
};
