const mongoose = require('mongoose');

const shortlistSchema = new mongoose.Schema({
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true
  },
  resume: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Resume',
    required: true
  },
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  matchDetails: {
    skillsMatch: {
      score: Number,
      matchedSkills: [String],
      missingSkills: [String]
    },
    experienceMatch: {
      score: Number,
      yearsMatch: Boolean,
      levelMatch: Boolean
    },
    educationMatch: {
      score: Number,
      degreeMatch: Boolean,
      institutionMatch: Boolean
    },
    locationMatch: {
      score: Number,
      isRemote: Boolean,
      distance: Number
    },
    keywordMatch: {
      score: Number,
      matchedKeywords: [String]
    }
  },
  status: {
    type: String,
    enum: ['pending', 'reviewed', 'shortlisted', 'rejected', 'interviewed', 'hired'],
    default: 'pending'
  },
  notes: String,
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewedAt: Date,
  interviewScheduled: Date,
  interviewNotes: String,
  finalDecision: {
    type: String,
    enum: ['hire', 'reject', 'pending']
  },
  finalDecisionDate: Date
}, {
  timestamps: true
});

// Compound index for efficient queries
shortlistSchema.index({ job: 1, score: -1 });
shortlistSchema.index({ job: 1, status: 1 });

module.exports = mongoose.model('Shortlist', shortlistSchema);