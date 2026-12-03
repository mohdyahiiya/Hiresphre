const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [120, 'Job title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
    },
    responsibilities: {
      type: String,
      trim: true,
      default: '',
    },
    qualifications: {
      type: String,
      trim: true,
      default: '',
    },
    jobType: {
      type: String,
      enum: ['Full-Time', 'Part-Time', 'Internship', 'Contract', 'Remote'],
      required: [true, 'Job type is required'],
    },
    experienceLevel: {
      type: String,
      enum: ['Fresher', '0-1 Years', '1-3 Years', '3-5 Years', '5+ Years'],
      required: [true, 'Experience level is required'],
    },
    salaryMin: {
      type: Number,
      default: 0,
      min: [0, 'Minimum salary cannot be negative'],
    },
    salaryMax: {
      type: Number,
      default: 0,
      min: [0, 'Maximum salary cannot be negative'],
    },
    salaryRange: {
      type: String,
      trim: true,
      default: '',
    },
    requiredSkills: {
      type: [String],
      default: [],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    deadline: {
      type: Date,
      required: [true, 'Application deadline is required'],
    },
    vacancyCount: {
      type: Number,
      default: 1,
      min: [1, 'Vacancy count must be at least 1'],
    },
    status: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open',
    },
    moderationStatus: {
      type: String,
      enum: ['pending', 'approved', 'removed'],
      default: 'approved',
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    applicantCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

jobSchema.index({ title: 'text', description: 'text', requiredSkills: 'text', location: 'text' });
jobSchema.index({ status: 1, moderationStatus: 1, createdAt: -1 });
jobSchema.index({ companyId: 1 });
jobSchema.index({ recruiterId: 1 });
jobSchema.index({ location: 1, jobType: 1, experienceLevel: 1 });

module.exports = mongoose.model('Job', jobSchema);
