const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema(
  {
    alertId: {
      type: String,
      default: null,
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    metal: {
      type: String,
      enum: ['gold', 'silver'],
      default: 'gold',
    },
    purity: {
      type: String,
      default: '24K',
    },
    condition: {
      type: String,
      default: 'below',
    },
    currentPrice: {
      type: Number,
      required: true,
    },
    targetPrice: {
      type: Number,
      required: true,
    },
    unit: {
      type: String,
      default: 'per_gram',
    },
    channels: {
      type: [String],
      default: ['email'],
    },
    deliveryStatus: {
      email: {
        type: String,
        enum: ['sent', 'failed', 'skipped', 'simulated'],
        default: 'skipped',
      },
      sms: {
        type: String,
        enum: ['sent', 'failed', 'skipped', 'simulated'],
        default: 'skipped',
      },
    },
    isRead: {
      type: Boolean,
      default: false,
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

NotificationSchema.index({ isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', NotificationSchema);
