const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  filename: {
    type: String,
    required: true
  },
  originalName: {
    type: String,
    required: true
  },
  filePath: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  mimeType: {
    type: String,
    required: true
  },
  parsedData: {
    personalInfo: {
      name: String,
      email: String,
      phone: String,
      location: String,
      linkedin: String,
      github: String,
      website: String
    },
    summary: String,
    experience: [{
      title: String,
      company: String,
      location: String,
      startDate: String,
      endDate: String,
      current: Boolean,
      description: String,
      skills: [String]
    }],
    education: [{
      degree: String,
      institution: String,
      field: String,
      graduationYear: String,
      gpa: String
    }],
    skills: [String],
    certifications: [{
      name: String,
      issuer: String,
      date: String,
      expiry: String
    }],
    projects: [{
      name: String,
      description: String,
      technologies: [String],
      url: String,
      startDate: String,
      endDate: String
    }],
    languages: [{
      name: String,
      proficiency: String
    }]
  },
  extractedText: String,
  skills: [String],
  experienceYears: Number,
  educationLevel: String,
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['processing', 'parsed', 'failed'],
    default: 'processing'
  },
  processingError: String
}, {
  timestamps: true
});

// Index for better search performance
resumeSchema.index({ 
  'parsedData.personalInfo.name': 'text',
  'parsedData.personalInfo.email': 'text',
  'skills': 'text',
  'parsedData.experience.company': 'text'
});

module.exports = mongoose.model('Resume', resumeSchema);