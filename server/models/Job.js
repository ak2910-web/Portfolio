const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  requirements: {
    skills: [String],
    experience: {
      min: Number,
      max: Number
    },
    education: [String],
    languages: [String]
  },
  location: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['full-time', 'part-time', 'contract', 'internship'],
    default: 'full-time'
  },
  department: {
    type: String,
    trim: true
  },
  salary: {
    min: Number,
    max: Number,
    currency: {
      type: String,
      default: 'USD'
    }
  },
  status: {
    type: String,
    enum: ['draft', 'active', 'paused', 'closed'],
    default: 'draft'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  shortlistingCriteria: {
    skillsWeight: { type: Number, default: 0.3 },
    experienceWeight: { type: Number, default: 0.25 },
    educationWeight: { type: Number, default: 0.2 },
    keywordsWeight: { type: Number, default: 0.25 }
  },
  keywords: [String],
  deadline: Date,
  applicationsCount: {
    type: Number,
    default: 0
  },
  shortlistedCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index for better search performance
jobSchema.index({ title: 'text', description: 'text', requirements: 'text' });
jobSchema.index({ status: 1 });
jobSchema.index({ createdBy: 1 });

module.exports = mongoose.model('Job', jobSchema);