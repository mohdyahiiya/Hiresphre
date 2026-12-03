const mongoose = require('mongoose');

const candidateProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      default: '',
    },
    headline: {
      type: String,
      trim: true,
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      default: '',
    },
    profilePicture: {
      type: String,
      default: '',
    },
    education: [
      {
        institution: { type: String, trim: true, required: true },
        degree: { type: String, trim: true, required: true },
        fieldOfStudy: { type: String, trim: true, default: '' },
        startYear: { type: String, trim: true, default: '' },
        endYear: { type: String, trim: true, default: '' },
        grade: { type: String, trim: true, default: '' },
      },
    ],
    experience: [
      {
        company: { type: String, trim: true, required: true },
        title: { type: String, trim: true, required: true },
        location: { type: String, trim: true, default: '' },
        startDate: { type: String, trim: true, default: '' },
        endDate: { type: String, trim: true, default: '' },
        current: { type: Boolean, default: false },
        description: { type: String, trim: true, default: '' },
      },
    ],
    totalExperienceYears: {
      type: Number,
      default: 0,
      min: 0,
    },
    skills: {
      type: [String],
      default: [],
    },
    certifications: [
      {
        name: { type: String, trim: true, required: true },
        issuer: { type: String, trim: true, default: '' },
        year: { type: String, trim: true, default: '' },
        credentialUrl: { type: String, trim: true, default: '' },
      },
    ],
    projects: [
      {
        title: { type: String, trim: true, required: true },
        description: { type: String, trim: true, default: '' },
        techStack: { type: String, trim: true, default: '' },
        link: { type: String, trim: true, default: '' },
      },
    ],
    achievements: {
      type: [String],
      default: [],
    },
    resumeUrl: {
      type: String,
      default: '',
    },
    resumeOriginalName: {
      type: String,
      default: '',
    },
    profileLinks: {
      linkedin: { type: String, trim: true, default: '' },
      github: { type: String, trim: true, default: '' },
      portfolio: { type: String, trim: true, default: '' },
    },
    completionPercentage: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

candidateProfileSchema.index({ skills: 1 });

candidateProfileSchema.methods.calculateCompletion = function () {
  let score = 0;
  if (this.phone) score += 10;
  if (this.location) score += 10;
  if (this.headline || this.bio) score += 10;
  if (this.education && this.education.length > 0) score += 15;
  if (this.skills && this.skills.length > 0) score += 15;
  if (this.experience && this.experience.length > 0) score += 10;
  if (this.projects && this.projects.length > 0) score += 10;
  if (this.resumeUrl) score += 15;
  if (this.profileLinks && (this.profileLinks.linkedin || this.profileLinks.github)) score += 5;
  this.completionPercentage = Math.min(score, 100);
  return this.completionPercentage;
};

module.exports = mongoose.model('CandidateProfile', candidateProfileSchema);
