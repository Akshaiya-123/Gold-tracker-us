const mongoose = require('mongoose');

const WatchlistSchema = new mongoose.Schema(
  {
    metal: {
      type: String,
      required: [true, 'Select metal'],
      enum: ['gold', 'silver'],
      default: 'gold',
    },
    purity: {
      type: String,
      required: [true, 'Select purity'],
      default: '22K',
    },
    note: {
      type: String,
      required: [true, 'Enter purchase purpose or note'],
      trim: true,
    },
    targetBuyPrice: {
      type: Number,
      required: [true, 'Enter target buy price'],
    },
    addedAt: {
      type: Date,
      default: Date.now,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret._id.toString();
        delete ret.__v;
        return ret;
      },
    },
    toObject: { virtuals: true },
  }
);

module.exports = mongoose.model('Watchlist', WatchlistSchema);
