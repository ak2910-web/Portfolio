const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    trim: true
  },
  resumeFile: {
    filename: String,
    originalName: String,
    path: String,
    size: Number,
    mimetype: String
  },
  parsedData: {
    skills: [String],
    experience: Number, // in years
    education: [{
      degree: String,
      institution: String,
      year: Number
    }],
    previousCompanies: [String],
    currentPosition: String,
    summary: String,
    languages: [String],
    certifications: [String]
  },
  scores: {
    overall: { type: Number, default: 0 },
    skills: { type: Number, default: 0 },
    experience: { type: Number, default: 0 },
    education: { type: Number, default: 0 },
    keywords: { type: Number, default: 0 }
  },
  status: {
    type: String,
    enum: ['new', 'reviewed', 'shortlisted', 'rejected', 'hired'],
    default: 'new'
  },
  notes: [{
    text: String,
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    addedAt: { type: Date, default: Date.now }
  }],
  tags: [String],
  source: {
    type: String,
    enum: ['upload', 'linkedin', 'indeed', 'other'],
    default: 'upload'
  },
  jobApplications: [{
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
    appliedAt: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ['applied', 'shortlisted', 'interviewed', 'rejected', 'hired'],
      default: 'applied'
    }
  }]
}, {
  timestamps: true
});

// Index for better search performance
candidateSchema.index({ name: 'text', email: 'text', 'parsedData.skills': 'text' });
candidateSchema.index({ status: 1 });
candidateSchema.index({ 'scores.overall': -1 });

module.exports = mongoose.model('Candidate', candidateSchema);