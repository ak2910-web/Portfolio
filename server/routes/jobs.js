const express = require('express');
const { body, validationResult } = require('express-validator');
const Job = require('../models/Job');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Create new job
router.post('/', auth, [
  body('title').trim().isLength({ min: 3 }).withMessage('Job title must be at least 3 characters'),
  body('description').trim().isLength({ min: 10 }).withMessage('Job description must be at least 10 characters'),
  body('requirements.skills').isArray().withMessage('Skills must be an array'),
  body('company.name').trim().notEmpty().withMessage('Company name is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const jobData = {
      ...req.body,
      createdBy: req.user._id,
      keywords: extractKeywords(req.body.title + ' ' + req.body.description)
    };

    const job = new Job(jobData);
    await job.save();

    res.status(201).json({
      message: 'Job created successfully',
      job
    });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ message: 'Error creating job' });
  }
});

// Get all jobs
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status, search, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    const query = { createdBy: req.user._id };
    
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { 'company.name': { $regex: search, $options: 'i' } },
        { keywords: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const jobs = await Job.find(query)
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('createdBy', 'name email');

    const total = await Job.countDocuments(query);

    res.json({
      jobs,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ message: 'Error fetching jobs' });
  }
});

// Get single job
router.get('/:id', auth, async (req, res) => {
  try {
    const job = await Job.findOne({
      _id: req.params.id,
      createdBy: req.user._id
    }).populate('createdBy', 'name email');

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.json(job);
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ message: 'Error fetching job' });
  }
});

// Update job
router.put('/:id', auth, [
  body('title').optional().trim().isLength({ min: 3 }).withMessage('Job title must be at least 3 characters'),
  body('description').optional().trim().isLength({ min: 10 }).withMessage('Job description must be at least 10 characters'),
  body('status').optional().isIn(['active', 'paused', 'closed']).withMessage('Invalid status')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const updateData = { ...req.body };
    if (updateData.title || updateData.description) {
      updateData.keywords = extractKeywords(
        (updateData.title || '') + ' ' + (updateData.description || '')
      );
    }

    const job = await Job.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.user._id },
      updateData,
      { new: true, runValidators: true }
    );

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.json({
      message: 'Job updated successfully',
      job
    });
  } catch (error) {
    console.error('Update job error:', error);
    res.status(500).json({ message: 'Error updating job' });
  }
});

// Delete job
router.delete('/:id', auth, async (req, res) => {
  try {
    const job = await Job.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user._id
    });

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ message: 'Error deleting job' });
  }
});

// Get job statistics
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const stats = await Job.aggregate([
      { $match: { createdBy: req.user._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalJobs = await Job.countDocuments({ createdBy: req.user._id });
    const activeJobs = await Job.countDocuments({ 
      createdBy: req.user._id, 
      status: 'active' 
    });

    const skillStats = await Job.aggregate([
      { $match: { createdBy: req.user._id } },
      { $unwind: '$requirements.skills' },
      { $group: { _id: '$requirements.skills', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      totalJobs,
      activeJobs,
      statusBreakdown: stats,
      topSkills: skillStats
    });
  } catch (error) {
    console.error('Get job stats error:', error);
    res.status(500).json({ message: 'Error fetching job statistics' });
  }
});

// Search jobs
router.get('/search/query', auth, async (req, res) => {
  try {
    const { q, skills, experience, location, type } = req.query;
    const query = { createdBy: req.user._id, status: 'active' };

    if (q) {
      query.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { keywords: { $in: [new RegExp(q, 'i')] } }
      ];
    }

    if (skills && skills.length > 0) {
      query['requirements.skills'] = { $in: skills };
    }

    if (experience) {
      query['requirements.experience.min'] = { $lte: parseInt(experience) };
    }

    if (location) {
      query['requirements.location'] = { $regex: location, $options: 'i' };
    }

    if (type) {
      query['requirements.type'] = type;
    }

    const jobs = await Job.find(query)
      .sort({ createdAt: -1 })
      .limit(20)
      .populate('createdBy', 'name email');

    res.json({ jobs });
  } catch (error) {
    console.error('Search jobs error:', error);
    res.status(500).json({ message: 'Error searching jobs' });
  }
});

// Helper function to extract keywords from text
function extractKeywords(text) {
  const commonWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should'];
  
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(word => word.length > 2 && !commonWords.includes(word))
    .slice(0, 20); // Limit to 20 keywords
}

module.exports = router;