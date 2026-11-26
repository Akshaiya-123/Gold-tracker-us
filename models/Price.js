const mongoose = require('mongoose');

const PriceSchema = new mongoose.Schema(
  {
    metal: {
      type: String,
      required: true,
      enum: ['gold', 'silver'],
      index: true,
    },
    purity: {
      type: String,
      required: true,
      enum: ['24K', '22K', '18K', 'silver'],
      index: true,
    },
    pricePerGram: {
      type: Number,
      required: true,
    },
    price10Grams: {
      type: Number,
      required: true,
    },
    priceKg: {
      type: Number,
      required: true,
    },
    previousDayPrice: {
      type: Number,
      required: true,
    },
    change: {
      type: Number,
      required: true,
    },
    percentageChange: {
      type: Number,
      required: true,
    },
    highToday: {
      type: Number,
      required: true,
    },
    lowToday: {
      type: Number,
      required: true,
    },
    openingPrice: {
      type: Number,
      required: true,
    },
    fiftyTwoWeekHigh: {
      type: Number,
      required: true,
    },
    fiftyTwoWeekLow: {
      type: Number,
      required: true,
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
      index: true,
    },
    isCurrent: {
      type: Boolean,
      default: true,
      index: true,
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
  }
);

// Compound index for querying latest price for a specific metal and purity
PriceSchema.index({ metal: 1, purity: 1, isCurrent: 1 });
PriceSchema.index({ metal: 1, purity: 1, createdAt: -1 });

module.exports = mongoose.model('Price', PriceSchema);
