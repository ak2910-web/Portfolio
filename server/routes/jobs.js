const express = require('express');
const Job = require('../models/Job');
const Candidate = require('../models/Candidate');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/jobs
// @desc    Create a new job posting
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const jobData = {
      ...req.body,
      hiringManager: req.user._id
    };

    const job = new Job(jobData);
    await job.save();

    res.status(201).json({
      message: 'Job created successfully',
      job
    });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ message: 'Server error while creating job' });
  }
});

// @route   GET /api/jobs
// @desc    Get all jobs for the user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const jobs = await Job.find({ hiringManager: req.user._id })
      .populate('candidates.candidate', 'name email status')
      .sort({ createdAt: -1 });

    res.json({ jobs });
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ message: 'Server error while fetching jobs' });
  }
});

// @route   GET /api/jobs/:id
// @desc    Get single job
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const job = await Job.findOne({
      _id: req.params.id,
      hiringManager: req.user._id
    }).populate('candidates.candidate', 'name email status parsedData');

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.json({ job });
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ message: 'Server error while fetching job' });
  }
});

// @route   PUT /api/jobs/:id
// @desc    Update job
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const job = await Job.findOneAndUpdate(
      { _id: req.params.id, hiringManager: req.user._id },
      req.body,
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
    res.status(500).json({ message: 'Server error while updating job' });
  }
});

// @route   POST /api/jobs/:id/candidates
// @desc    Add candidate to job
// @access  Private
router.post('/:id/candidates', auth, async (req, res) => {
  try {
    const { candidateId } = req.body;

    if (!candidateId) {
      return res.status(400).json({ message: 'Candidate ID is required' });
    }

    // Check if candidate exists and belongs to user
    const candidate = await Candidate.findOne({
      _id: candidateId,
      addedBy: req.user._id
    });

    if (!candidate) {
      return res.status(404).json({ message: 'Candidate not found' });
    }

    // Check if candidate is already added to this job
    const job = await Job.findOne({
      _id: req.params.id,
      hiringManager: req.user._id,
      'candidates.candidate': candidateId
    });

    if (job) {
      return res.status(400).json({ message: 'Candidate already added to this job' });
    }

    // Add candidate to job
    const updatedJob = await Job.findOneAndUpdate(
      { _id: req.params.id, hiringManager: req.user._id },
      {
        $push: {
          candidates: {
            candidate: candidateId,
            status: 'applied'
          }
        }
      },
      { new: true }
    ).populate('candidates.candidate', 'name email status');

    if (!updatedJob) {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.json({
      message: 'Candidate added to job successfully',
      job: updatedJob
    });
  } catch (error) {
    console.error('Add candidate to job error:', error);
    res.status(500).json({ message: 'Server error while adding candidate to job' });
  }
});

// @route   DELETE /api/jobs/:id
// @desc    Delete job
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const job = await Job.findOneAndDelete({
      _id: req.params.id,
      hiringManager: req.user._id
    });

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ message: 'Server error while deleting job' });
  }
});

module.exports = router;