const express = require('express');
const { body, validationResult } = require('express-validator');
const Shortlist = require('../models/Shortlist');
const Resume = require('../models/Resume');
const Job = require('../models/Job');
const { auth } = require('../middleware/auth');
const matchingEngine = require('../services/matchingEngine');

const router = express.Router();

// Shortlist resumes for a job
router.post('/job/:jobId', auth, async (req, res) => {
  try {
    const { jobId } = req.params;
    const { resumeIds } = req.body;

    // Verify job exists and user has access
    const job = await Job.findOne({ _id: jobId, createdBy: req.user._id });
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Get resumes
    const resumes = await Resume.find({
      _id: { $in: resumeIds },
      uploadedBy: req.user._id,
      status: 'parsed'
    });

    if (resumes.length === 0) {
      return res.status(400).json({ message: 'No valid resumes found' });
    }

    // Calculate match scores and create shortlist entries
    const shortlistEntries = [];
    
    for (const resume of resumes) {
      // Check if already shortlisted
      const existing = await Shortlist.findOne({ job: jobId, resume: resume._id });
      if (existing) continue;

      const matchResult = matchingEngine.calculateMatchScore(resume, job);
      
      const shortlistEntry = new Shortlist({
        job: jobId,
        resume: resume._id,
        score: matchResult.totalScore,
        matchDetails: matchResult.matchDetails,
        reviewedBy: req.user._id
      });

      await shortlistEntry.save();
      shortlistEntries.push(shortlistEntry);
    }

    res.status(201).json({
      message: 'Resumes shortlisted successfully',
      count: shortlistEntries.length,
      shortlistEntries
    });
  } catch (error) {
    console.error('Shortlist error:', error);
    res.status(500).json({ message: 'Error shortlisting resumes' });
  }
});

// Auto-shortlist resumes for a job based on criteria
router.post('/job/:jobId/auto', auth, [
  body('minScore').optional().isInt({ min: 0, max: 100 }).withMessage('Min score must be between 0 and 100'),
  body('maxResults').optional().isInt({ min: 1, max: 100 }).withMessage('Max results must be between 1 and 100')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { jobId } = req.params;
    const { minScore = 60, maxResults = 20 } = req.body;

    // Verify job exists and user has access
    const job = await Job.findOne({ _id: jobId, createdBy: req.user._id });
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Get all parsed resumes for the user
    const resumes = await Resume.find({
      uploadedBy: req.user._id,
      status: 'parsed'
    });

    // Calculate match scores for all resumes
    const scoredResumes = resumes.map(resume => {
      const matchResult = matchingEngine.calculateMatchScore(resume, job);
      return {
        resume,
        score: matchResult.totalScore,
        matchDetails: matchResult.matchDetails
      };
    });

    // Filter by minimum score and sort by score
    const qualifiedResumes = scoredResumes
      .filter(item => item.score >= minScore)
      .sort((a, b) => b.score - a.score)
      .slice(0, maxResults);

    // Create shortlist entries
    const shortlistEntries = [];
    
    for (const item of qualifiedResumes) {
      // Check if already shortlisted
      const existing = await Shortlist.findOne({ 
        job: jobId, 
        resume: item.resume._id 
      });
      
      if (existing) continue;

      const shortlistEntry = new Shortlist({
        job: jobId,
        resume: item.resume._id,
        score: item.score,
        matchDetails: item.matchDetails,
        reviewedBy: req.user._id
      });

      await shortlistEntry.save();
      shortlistEntries.push(shortlistEntry);
    }

    res.status(201).json({
      message: 'Auto-shortlisting completed',
      totalResumes: resumes.length,
      qualifiedResumes: qualifiedResumes.length,
      shortlistedResumes: shortlistEntries.length,
      shortlistEntries
    });
  } catch (error) {
    console.error('Auto-shortlist error:', error);
    res.status(500).json({ message: 'Error auto-shortlisting resumes' });
  }
});

// Get shortlisted resumes for a job
router.get('/job/:jobId', auth, async (req, res) => {
  try {
    const { jobId } = req.params;
    const { page = 1, limit = 10, status, sortBy = 'score', sortOrder = 'desc' } = req.query;

    // Verify job exists and user has access
    const job = await Job.findOne({ _id: jobId, createdBy: req.user._id });
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    const query = { job: jobId };
    if (status) query.status = status;

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const shortlists = await Shortlist.find(query)
      .populate('resume', 'filename originalName parsedData skills experienceYears educationLevel')
      .populate('reviewedBy', 'name email')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Shortlist.countDocuments(query);

    res.json({
      shortlists,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get shortlist error:', error);
    res.status(500).json({ message: 'Error fetching shortlisted resumes' });
  }
});

// Update shortlist entry status
router.patch('/:id/status', auth, [
  body('status').isIn(['pending', 'reviewed', 'shortlisted', 'rejected', 'interviewed', 'hired']).withMessage('Invalid status'),
  body('notes').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { status, notes } = req.body;
    const updateData = { status, reviewedBy: req.user._id, reviewedAt: new Date() };
    
    if (notes) updateData.notes = notes;

    const shortlist = await Shortlist.findOneAndUpdate(
      { _id: req.params.id },
      updateData,
      { new: true }
    ).populate('resume', 'filename originalName parsedData')
     .populate('job', 'title company');

    if (!shortlist) {
      return res.status(404).json({ message: 'Shortlist entry not found' });
    }

    res.json({
      message: 'Status updated successfully',
      shortlist
    });
  } catch (error) {
    console.error('Update shortlist error:', error);
    res.status(500).json({ message: 'Error updating shortlist status' });
  }
});

// Get shortlist statistics
router.get('/stats/job/:jobId', auth, async (req, res) => {
  try {
    const { jobId } = req.params;

    // Verify job exists and user has access
    const job = await Job.findOne({ _id: jobId, createdBy: req.user._id });
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    const stats = await Shortlist.aggregate([
      { $match: { job: jobId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          avgScore: { $avg: '$score' }
        }
      }
    ]);

    const totalShortlisted = await Shortlist.countDocuments({ job: jobId });
    const avgScore = await Shortlist.aggregate([
      { $match: { job: jobId } },
      { $group: { _id: null, avgScore: { $avg: '$score' } } }
    ]);

    const scoreDistribution = await Shortlist.aggregate([
      { $match: { job: jobId } },
      {
        $bucket: {
          groupBy: '$score',
          boundaries: [0, 20, 40, 60, 80, 100],
          default: 'Other',
          output: { count: { $sum: 1 } }
        }
      }
    ]);

    res.json({
      totalShortlisted,
      averageScore: avgScore[0]?.avgScore || 0,
      statusBreakdown: stats,
      scoreDistribution
    });
  } catch (error) {
    console.error('Get shortlist stats error:', error);
    res.status(500).json({ message: 'Error fetching shortlist statistics' });
  }
});

// Get match explanation for a shortlist entry
router.get('/:id/explanation', auth, async (req, res) => {
  try {
    const shortlist = await Shortlist.findById(req.params.id)
      .populate('resume', 'parsedData skills experienceYears educationLevel')
      .populate('job', 'title description requirements');

    if (!shortlist) {
      return res.status(404).json({ message: 'Shortlist entry not found' });
    }

    const explanation = matchingEngine.generateMatchExplanation(shortlist.matchDetails);

    res.json({
      score: shortlist.score,
      explanation,
      matchDetails: shortlist.matchDetails
    });
  } catch (error) {
    console.error('Get explanation error:', error);
    res.status(500).json({ message: 'Error generating match explanation' });
  }
});

// Delete shortlist entry
router.delete('/:id', auth, async (req, res) => {
  try {
    const shortlist = await Shortlist.findByIdAndDelete(req.params.id);

    if (!shortlist) {
      return res.status(404).json({ message: 'Shortlist entry not found' });
    }

    res.json({ message: 'Shortlist entry deleted successfully' });
  } catch (error) {
    console.error('Delete shortlist error:', error);
    res.status(500).json({ message: 'Error deleting shortlist entry' });
  }
});

module.exports = router;