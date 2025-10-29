const express = require('express');
const { auth } = require('../middleware/auth');
const AIAnalyzer = require('../utils/aiAnalysis');
const Job = require('../models/Job');
const Candidate = require('../models/Candidate');

const router = express.Router();

// Analyze candidate against a job
router.post('/analyze/:candidateId/job/:jobId', auth, async (req, res) => {
  try {
    const { candidateId, jobId } = req.params;

    const [candidate, job] = await Promise.all([
      Candidate.findById(candidateId),
      Job.findById(jobId)
    ]);

    if (!candidate || !job) {
      return res.status(404).json({ 
        message: !candidate ? 'Candidate not found' : 'Job not found' 
      });
    }

    const analysis = await AIAnalyzer.analyzeResume(
      candidate.parsedResume,
      job
    );

    // Add the analysis to candidate's job matches
    const existingMatchIndex = candidate.jobMatches.findIndex(
      match => match.jobId.toString() === jobId
    );

    if (existingMatchIndex >= 0) {
      candidate.jobMatches[existingMatchIndex] = {
        jobId,
        analysis,
        analyzedAt: new Date()
      };
    } else {
      candidate.jobMatches.push({
        jobId,
        analysis,
        analyzedAt: new Date()
      });
    }

    await candidate.save();

    res.json({
      message: 'Analysis completed successfully',
      analysis
    });

  } catch (error) {
    console.error('Resume analysis error:', error);
    res.status(500).json({ 
      message: 'Error analyzing resume', 
      error: error.message 
    });
  }
});

// Get all analyses for a candidate
router.get('/analyses/:candidateId', auth, async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.candidateId)
      .populate('jobMatches.jobId', 'title company');

    if (!candidate) {
      return res.status(404).json({ message: 'Candidate not found' });
    }

    res.json(candidate.jobMatches);

  } catch (error) {
    console.error('Error fetching analyses:', error);
    res.status(500).json({ 
      message: 'Error fetching analyses', 
      error: error.message 
    });
  }
});

module.exports = router;