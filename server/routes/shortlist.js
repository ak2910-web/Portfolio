const express = require('express');
const Candidate = require('../models/Candidate');
const Job = require('../models/Job');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Shortlist candidates for a job
router.post('/job/:jobId', auth, async (req, res) => {
  try {
    const { jobId } = req.params;
    const { 
      criteria = {},
      limit = 10,
      minScore = 0
    } = req.body;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check if user has access to this job
    if (job.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Build query for candidates who applied to this job
    const query = {
      'jobApplications.jobId': jobId,
      'scores.overall': { $gte: minScore }
    };

    // Apply additional filters
    if (criteria.skills && criteria.skills.length > 0) {
      query['parsedData.skills'] = { $in: criteria.skills };
    }

    if (criteria.experience) {
      query['parsedData.experience'] = { $gte: criteria.experience };
    }

    if (criteria.education && criteria.education.length > 0) {
      query['parsedData.education.degree'] = { $in: criteria.education };
    }

    // Get candidates sorted by score
    const candidates = await Candidate.find(query)
      .sort({ 'scores.overall': -1 })
      .limit(limit)
      .populate('notes.addedBy', 'name');

    // Update job applications status to shortlisted
    const candidateIds = candidates.map(c => c._id);
    await Candidate.updateMany(
      { _id: { $in: candidateIds } },
      { 
        $set: { 
          'jobApplications.$.status': 'shortlisted',
          status: 'shortlisted'
        }
      }
    );

    // Update job statistics
    await Job.findByIdAndUpdate(jobId, {
      $inc: { shortlistedCount: candidates.length }
    });

    res.json({
      message: 'Candidates shortlisted successfully',
      shortlistedCount: candidates.length,
      candidates: candidates.map(candidate => ({
        id: candidate._id,
        name: candidate.name,
        email: candidate.email,
        scores: candidate.scores,
        parsedData: candidate.parsedData,
        status: 'shortlisted'
      }))
    });
  } catch (error) {
    console.error('Shortlist error:', error);
    res.status(500).json({ message: 'Error shortlisting candidates' });
  }
});

// Get shortlisted candidates for a job
router.get('/job/:jobId', auth, async (req, res) => {
  try {
    const { jobId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check if user has access to this job
    if (job.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const candidates = await Candidate.find({
      'jobApplications.jobId': jobId,
      'jobApplications.status': 'shortlisted'
    })
    .sort({ 'scores.overall': -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .populate('notes.addedBy', 'name');

    const total = await Candidate.countDocuments({
      'jobApplications.jobId': jobId,
      'jobApplications.status': 'shortlisted'
    });

    res.json({
      job: {
        id: job._id,
        title: job.title
      },
      candidates,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get shortlisted error:', error);
    res.status(500).json({ message: 'Error fetching shortlisted candidates' });
  }
});

// Auto-shortlist based on AI scoring
router.post('/auto/:jobId', auth, async (req, res) => {
  try {
    const { jobId } = req.params;
    const { 
      threshold = 70,
      limit = 20
    } = req.body;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check if user has access to this job
    if (job.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Get candidates with scores above threshold
    const candidates = await Candidate.find({
      'jobApplications.jobId': jobId,
      'scores.overall': { $gte: threshold }
    })
    .sort({ 'scores.overall': -1 })
    .limit(limit);

    // Update status to shortlisted
    const candidateIds = candidates.map(c => c._id);
    await Candidate.updateMany(
      { _id: { $in: candidateIds } },
      { 
        $set: { 
          'jobApplications.$.status': 'shortlisted',
          status: 'shortlisted'
        }
      }
    );

    // Update job statistics
    await Job.findByIdAndUpdate(jobId, {
      $inc: { shortlistedCount: candidates.length }
    });

    res.json({
      message: 'Auto-shortlisting completed',
      threshold,
      shortlistedCount: candidates.length,
      candidates: candidates.map(candidate => ({
        id: candidate._id,
        name: candidate.name,
        email: candidate.email,
        scores: candidate.scores
      }))
    });
  } catch (error) {
    console.error('Auto-shortlist error:', error);
    res.status(500).json({ message: 'Error in auto-shortlisting' });
  }
});

// Get shortlisting analytics
router.get('/analytics/:jobId', auth, async (req, res) => {
  try {
    const { jobId } = req.params;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check if user has access to this job
    if (job.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Get application statistics
    const applicationStats = await Candidate.aggregate([
      { $match: { 'jobApplications.jobId': job._id } },
      {
        $group: {
          _id: '$jobApplications.status',
          count: { $sum: 1 },
          avgScore: { $avg: '$scores.overall' }
        }
      }
    ]);

    // Get score distribution
    const scoreDistribution = await Candidate.aggregate([
      { $match: { 'jobApplications.jobId': job._id } },
      {
        $bucket: {
          groupBy: '$scores.overall',
          boundaries: [0, 20, 40, 60, 80, 100],
          default: 'Other',
          output: {
            count: { $sum: 1 },
            candidates: { $push: { name: '$name', score: '$scores.overall' } }
          }
        }
      }
    ]);

    // Get top skills among shortlisted candidates
    const topSkills = await Candidate.aggregate([
      { 
        $match: { 
          'jobApplications.jobId': job._id,
          'jobApplications.status': 'shortlisted'
        }
      },
      { $unwind: '$parsedData.skills' },
      { $group: { _id: '$parsedData.skills', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      job: {
        id: job._id,
        title: job.title,
        totalApplications: job.applicationsCount,
        shortlistedCount: job.shortlistedCount
      },
      applicationStats,
      scoreDistribution,
      topSkills
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ message: 'Error fetching analytics' });
  }
});

// Remove candidate from shortlist
router.delete('/:jobId/:candidateId', auth, async (req, res) => {
  try {
    const { jobId, candidateId } = req.params;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check if user has access to this job
    if (job.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const candidate = await Candidate.findById(candidateId);
    if (!candidate) {
      return res.status(404).json({ message: 'Candidate not found' });
    }

    // Update candidate status
    await Candidate.updateOne(
      { 
        _id: candidateId,
        'jobApplications.jobId': jobId
      },
      { 
        $set: { 
          'jobApplications.$.status': 'rejected',
          status: 'rejected'
        }
      }
    );

    // Update job statistics
    await Job.findByIdAndUpdate(jobId, {
      $inc: { shortlistedCount: -1 }
    });

    res.json({
      message: 'Candidate removed from shortlist',
      candidate: {
        id: candidate._id,
        name: candidate.name,
        status: 'rejected'
      }
    });
  } catch (error) {
    console.error('Remove from shortlist error:', error);
    res.status(500).json({ message: 'Error removing candidate from shortlist' });
  }
});

module.exports = router;