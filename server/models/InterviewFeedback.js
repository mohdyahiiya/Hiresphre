const mongoose = require('mongoose');

const interviewFeedbackSchema = new mongoose.Schema(
  {
    interviewId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Interview',
      required: true,
    },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
    },
    interviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    interviewerName: {
      type: String,
      trim: true,
      default: '',
    },
    round: {
      type: Number,
      default: 1,
    },
    ratings: {
      technicalKnowledge: {
        type: Number,
        required: true,
        min: [0, 'Minimum score is 0'],
        max: [30, 'Technical Knowledge max score is 30'],
      },
      problemSolving: {
        type: Number,
        required: true,
        min: [0, 'Minimum score is 0'],
        max: [25, 'Problem Solving max score is 25'],
      },
      communication: {
        type: Number,
        required: true,
        min: [0, 'Minimum score is 0'],
        max: [20, 'Communication max score is 20'],
      },
      practicalSkills: {
        type: Number,
        required: true,
        min: [0, 'Minimum score is 0'],
        max: [15, 'Practical Skills max score is 15'],
      },
      confidenceApproach: {
        type: Number,
        required: true,
        min: [0, 'Minimum score is 0'],
        max: [10, 'Confidence & Approach max score is 10'],
      },
    },
    totalScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    comments: {
      type: String,
      trim: true,
      required: [true, 'Interview remarks are required'],
    },
    recommendation: {
      type: String,
      enum: ['Strong Hire', 'Hire', 'Next Round', 'On Hold', 'No Hire'],
      required: [true, 'Recommendation is required'],
    },
  },
  { timestamps: true }
);

interviewFeedbackSchema.pre('save', function (next) {
  if (this.ratings) {
    this.totalScore =
      Number(this.ratings.technicalKnowledge || 0) +
      Number(this.ratings.problemSolving || 0) +
      Number(this.ratings.communication || 0) +
      Number(this.ratings.practicalSkills || 0) +
      Number(this.ratings.confidenceApproach || 0);
  }
  next();
});

interviewFeedbackSchema.index({ interviewId: 1 });
interviewFeedbackSchema.index({ applicationId: 1 });

module.exports = mongoose.model('InterviewFeedback', interviewFeedbackSchema);
