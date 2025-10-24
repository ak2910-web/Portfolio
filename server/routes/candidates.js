const express = require('express');
const Candidate = require('../models/Candidate');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/candidates/stats
// @desc    Get candidate statistics
// @access  Private
router.get('/stats', auth, async (req, res) => {
  try {
    const userId = req.user._id;

    const stats = await Candidate.aggregate([
      { $match: { addedBy: userId } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          new: { $sum: { $cond: [{ $eq: ['$status', 'new'] }, 1, 0] } },
          reviewed: { $sum: { $cond: [{ $eq: ['$status', 'reviewed'] }, 1, 0] } },
          shortlisted: { $sum: { $cond: [{ $eq: ['$status', 'shortlisted'] }, 1, 0] } },
          rejected: { $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] } },
          hired: { $sum: { $cond: [{ $eq: ['$status', 'hired'] }, 1, 0] } },
          avgRating: { $avg: '$rating' }
        }
      }
    ]);

    const skillStats = await Candidate.aggregate([
      { $match: { addedBy: userId } },
      { $unwind: '$parsedData.skills' },
      {
        $group: {
          _id: '$parsedData.skills',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    const monthlyStats = await Candidate.aggregate([
      { $match: { addedBy: userId } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 }
    ]);

    res.json({
      overview: stats[0] || {
        total: 0,
        new: 0,
        reviewed: 0,
        shortlisted: 0,
        rejected: 0,
        hired: 0,
        avgRating: 0
      },
      topSkills: skillStats,
      monthlyTrends: monthlyStats
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: 'Server error while fetching statistics' });
  }
});

// @route   GET /api/candidates/search
// @desc    Search candidates
// @access  Private
router.get('/search', auth, async (req, res) => {
  try {
    const { q, skills, experience, status } = req.query;
    const userId = req.user._id;

    const query = { addedBy: userId };

    if (q) {
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { 'parsedData.skills': { $regex: q, $options: 'i' } }
      ];
    }

    if (skills) {
      const skillArray = skills.split(',').map(skill => skill.trim());
      query['parsedData.skills'] = { $in: skillArray };
    }

    if (experience) {
      const expRange = experience.split('-');
      if (expRange.length === 2) {
        query['parsedData.totalExperience'] = {
          $gte: parseInt(expRange[0]),
          $lte: parseInt(expRange[1])
        };
      }
    }

    if (status) {
      query.status = status;
    }

    const candidates = await Candidate.find(query)
      .select('name email status rating parsedData.skills parsedData.totalExperience createdAt')
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({ candidates });
  } catch (error) {
    console.error('Search candidates error:', error);
    res.status(500).json({ message: 'Server error while searching candidates' });
  }
});

module.exports = router;