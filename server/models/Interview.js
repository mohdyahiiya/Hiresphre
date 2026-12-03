const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema(
  {
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    interviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    interviewerName: {
      type: String,
      trim: true,
      required: [true, 'Interviewer name is required'],
    },
    round: {
      type: Number,
      default: 1,
      min: [1, 'Round must be at least 1'],
    },
    roundTitle: {
      type: String,
      trim: true,
      default: 'Technical Round',
    },
    date: {
      type: Date,
      required: [true, 'Interview date is required'],
    },
    time: {
      type: String,
      required: [true, 'Interview time is required'],
      trim: true,
    },
    interviewType: {
      type: String,
      enum: ['Online', 'In-Person', 'Phone'],
      required: [true, 'Interview type is required'],
    },
    meetingLink: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['Scheduled', 'Rescheduled', 'Completed', 'Cancelled'],
      default: 'Scheduled',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

interviewSchema.index({ applicationId: 1, round: 1 });
interviewSchema.index({ candidateId: 1, date: 1 });
interviewSchema.index({ recruiterId: 1, date: 1 });

module.exports = mongoose.model('Interview', interviewSchema);
