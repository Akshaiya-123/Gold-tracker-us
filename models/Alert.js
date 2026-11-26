const mongoose = require('mongoose');

const AlertSchema = new mongoose.Schema(
  {
    metal: {
      type: String,
      required: [true, 'Please select metal (gold/silver)'],
      enum: ['gold', 'silver'],
      default: 'gold',
    },
    purity: {
      type: String,
      required: [true, 'Please select purity'],
      enum: ['24K', '22K', '18K', 'silver'],
      default: '24K',
    },
    condition: {
      type: String,
      required: [true, 'Please select condition (above/below)'],
      enum: ['above', 'below'],
      default: 'below',
    },
    targetPrice: {
      type: Number,
      required: [true, 'Please provide target threshold price'],
      min: [1, 'Target price must be greater than zero'],
    },
    unit: {
      type: String,
      enum: ['per_gram', '10_grams', 'kilogram'],
      default: 'per_gram',
    },
    channels: {
      type: [String],
      enum: ['email', 'sms'],
      default: ['email'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: ['active', 'triggered', 'disabled'],
      default: 'active',
    },
    lastTriggeredAt: {
      type: Date,
      default: null,
    },
    lastPriceSeen: {
      type: Number,
      default: null,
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

AlertSchema.index({ isActive: 1, status: 1 });
AlertSchema.index({ metal: 1, purity: 1 });

module.exports = mongoose.model('Alert', AlertSchema);
