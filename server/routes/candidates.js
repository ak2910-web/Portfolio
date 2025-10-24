const express = require('express');
const Candidate = require('../models/Candidate');
const Job = require('../models/Job');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get all candidates with filtering and pagination
router.get('/', auth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      jobId
    } = req.query;

    const query = {};
    
    // Filter by status
    if (status) {
      query.status = status;
    }

    // Filter by job application
    if (jobId) {
      query['jobApplications.jobId'] = jobId;
    }

    // Search functionality
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { 'parsedData.skills': { $regex: search, $options: 'i' } }
      ];
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const candidates = await Candidate.find(query)
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('jobApplications.jobId', 'title')
      .populate('notes.addedBy', 'name');

    const total = await Candidate.countDocuments(query);

    res.json({
      candidates,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get candidates error:', error);
    res.status(500).json({ message: 'Error fetching candidates' });
  }
});

// Get candidate by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id)
      .populate('jobApplications.jobId', 'title description')
      .populate('notes.addedBy', 'name');

    if (!candidate) {
      return res.status(404).json({ message: 'Candidate not found' });
    }

    res.json(candidate);
  } catch (error) {
    console.error('Get candidate error:', error);
    res.status(500).json({ message: 'Error fetching candidate' });
  }
});

// Update candidate status
router.patch('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['new', 'reviewed', 'shortlisted', 'rejected', 'hired'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const candidate = await Candidate.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!candidate) {
      return res.status(404).json({ message: 'Candidate not found' });
    }

    res.json({
      message: 'Status updated successfully',
      candidate: {
        id: candidate._id,
        name: candidate.name,
        status: candidate.status
      }
    });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ message: 'Error updating status' });
  }
});

// Add note to candidate
router.post('/:id/notes', auth, async (req, res) => {
  try {
    const { text } = req.body;
    
    if (!text || text.trim().length === 0) {
      return res.status(400).json({ message: 'Note text is required' });
    }

    const candidate = await Candidate.findByIdAndUpdate(
      req.params.id,
      {
        $push: {
          notes: {
            text: text.trim(),
            addedBy: req.user._id
          }
        }
      },
      { new: true }
    ).populate('notes.addedBy', 'name');

    if (!candidate) {
      return res.status(404).json({ message: 'Candidate not found' });
    }

    res.json({
      message: 'Note added successfully',
      note: candidate.notes[candidate.notes.length - 1]
    });
  } catch (error) {
    console.error('Add note error:', error);
    res.status(500).json({ message: 'Error adding note' });
  }
});

// Add tags to candidate
router.post('/:id/tags', auth, async (req, res) => {
  try {
    const { tags } = req.body;
    
    if (!Array.isArray(tags)) {
      return res.status(400).json({ message: 'Tags must be an array' });
    }

    const candidate = await Candidate.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { tags: { $each: tags } } },
      { new: true }
    );

    if (!candidate) {
      return res.status(404).json({ message: 'Candidate not found' });
    }

    res.json({
      message: 'Tags added successfully',
      tags: candidate.tags
    });
  } catch (error) {
    console.error('Add tags error:', error);
    res.status(500).json({ message: 'Error adding tags' });
  }
});

// Remove tag from candidate
router.delete('/:id/tags/:tag', auth, async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndUpdate(
      req.params.id,
      { $pull: { tags: req.params.tag } },
      { new: true }
    );

    if (!candidate) {
      return res.status(404).json({ message: 'Candidate not found' });
    }

    res.json({
      message: 'Tag removed successfully',
      tags: candidate.tags
    });
  } catch (error) {
    console.error('Remove tag error:', error);
    res.status(500).json({ message: 'Error removing tag' });
  }
});

// Get candidate statistics
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const stats = await Candidate.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalCandidates = await Candidate.countDocuments();
    const recentCandidates = await Candidate.countDocuments({
      createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
    });

    const topSkills = await Candidate.aggregate([
      { $unwind: '$parsedData.skills' },
      { $group: { _id: '$parsedData.skills', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      statusDistribution: stats,
      totalCandidates,
      recentCandidates,
      topSkills
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: 'Error fetching statistics' });
  }
});

// Delete candidate
router.delete('/:id', auth, async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndDelete(req.params.id);

    if (!candidate) {
      return res.status(404).json({ message: 'Candidate not found' });
    }

    res.json({ message: 'Candidate deleted successfully' });
  } catch (error) {
    console.error('Delete candidate error:', error);
    res.status(500).json({ message: 'Error deleting candidate' });
  }
});

module.exports = router;