const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  message: {
    type: String,
    required: true,
    trim: true,
  },
  type: {
    type: String,
    enum: [
      'APPLICATION_SUBMITTED',
      'APPLICATION_STATUS',
      'INTERVIEW_SCHEDULED',
      'INTERVIEW_UPDATED',
      'INTERVIEW_CANCELLED',
      'FEEDBACK_ADDED',
      'COMPANY_VERIFICATION',
      'JOB_MODERATION',
      'ACCOUNT_STATUS',
      'GENERAL',
    ],
    default: 'GENERAL',
  },
  relatedId: {
    type: mongoose.Schema.Types.ObjectId,
    default: null,
  },
  isRead: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

notificationSchema.index({ userId: 1, createdAt: -1 });
notificationSchema.index({ userId: 1, isRead: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
