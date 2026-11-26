const mongoose = require('mongoose');
const Watchlist = require('../models/Watchlist');

/**
 * Helper to query watchlist by _id or custom id
 */
const findWatchlistById = async (id) => {
  if (mongoose.Types.ObjectId.isValid(id)) {
    const doc = await Watchlist.findById(id);
    if (doc) return doc;
  }
  return await Watchlist.findOne({ _id: id });
};

/**
 * @desc    Get user bullion purchase watchlist
 * @route   GET /api/watchlist
 * @access  Public / Private
 */
exports.getWatchlist = async (req, res, next) => {
  try {
    const items = await Watchlist.find().sort({ addedAt: -1 });
    res.status(200).json({
      success: true,
      count: items.length,
      data: items,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Add item to watchlist
 * @route   POST /api/watchlist
 * @access  Public / Private
 */
exports.addToWatchlist = async (req, res, next) => {
  try {
    const { metal, purity, note, targetBuyPrice } = req.body;

    const item = await Watchlist.create({
      metal: metal || 'gold',
      purity: purity || '22K',
      note,
      targetBuyPrice: Number(targetBuyPrice),
      user: req.user?._id || null,
    });

    res.status(201).json({
      success: true,
      data: item,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Remove item from watchlist
 * @route   DELETE /api/watchlist/:id
 * @access  Public / Private
 */
exports.removeFromWatchlist = async (req, res, next) => {
  try {
    const item = await findWatchlistById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, error: 'Watchlist item not found' });
    }

    await Watchlist.findByIdAndDelete(item._id);

    res.status(200).json({
      success: true,
      message: 'Item removed from watchlist',
    });
  } catch (err) {
    next(err);
  }
};
