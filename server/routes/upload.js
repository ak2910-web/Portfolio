const express = require('express');
const upload = require('../utils/fileUpload');
const resumeParser = require('../utils/resumeParser');
const aiAnalyzer = require('../utils/aiAnalysis');
const Candidate = require('../models/Candidate');
const Job = require('../models/Job');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Upload single resume and analyze against a job
router.post('/resume', auth, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { name, email, phone, jobId } = req.body;

    if (!name || !email || !jobId) {
      return res.status(400).json({ message: 'Name, email and job ID are required' });
    }

    // Get the job details
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Parse resume
    const resumeData = await resumeParser.parseResume(req.file.path, req.file.mimetype);
    
    // Analyze resume against job requirements
    const analysisResult = await aiAnalyzer.analyzeResume(resumeData, job);

    // Check if candidate already exists
    let candidate = await Candidate.findOne({ email });

    const resumeFileData = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      path: req.file.path,
      uploadedAt: new Date()
    };

    const jobMatchData = {
      jobId: job._id,
      analysis: analysisResult,
      analyzedAt: new Date()
    };

    if (candidate) {
      // Update existing candidate
      candidate.resumeFile = resumeFileData;
      candidate.jobMatches = candidate.jobMatches || [];
      candidate.jobMatches.push(jobMatchData);
      candidate.parsedResume = resumeData;
      candidate.updatedAt = new Date();
      await candidate.save();
    } else {
      // Create new candidate
      candidate = new Candidate({
        name,
        email,
        phone,
        resumeFile: resumeFileData,
        parsedResume: resumeData,
        jobMatches: [jobMatchData]
      });
      await candidate.save();
    }

    res.status(200).json({
      message: 'Resume uploaded and analyzed successfully',
      candidate: {
        id: candidate._id,
        name: candidate.name,
        email: candidate.email,
        jobMatch: analysisResult
      }
    });

  } catch (error) {
    console.error('Resume upload error:', error);
    res.status(500).json({ message: 'Error processing resume upload', error: error.message });
  }
});

// Bulk upload resumes (optional)
router.post('/resumes', auth, upload.array('resumes', 10), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No files uploaded' });
    }

    const { jobId } = req.body;
    const results = [];

    for (const file of req.files) {
      try {
        const name = file.originalname.split('.')[0] || 'Unknown';
        const email = `${name.toLowerCase().replace(/\s+/g, '.')}@example.com`;

        const parsedData = await resumeParser.parseResume(file.path, file.mimetype);
        const scores = calculateScores(parsedData, jobId);

        const candidate = new Candidate({
          name,
          email,
          resumeFile: {
            filename: file.filename,
            originalName: file.originalname,
            path: file.path,
            size: file.size,
            mimetype: file.mimetype
          },
          parsedData,
          scores,
          source: 'upload'
        });

        if (jobId) {
          candidate.jobApplications = candidate.jobApplications || [];
          candidate.jobApplications.push({ jobId, status: 'applied' });
        }

        await candidate.save();

        results.push({ success: true, candidate: { id: candidate._id, name: candidate.name, scores: candidate.scores } });
      } catch (error) {
        results.push({ success: false, filename: file.originalname, error: error.message });
      }
    }

    res.json({
      message: 'Bulk upload completed',
      results,
      successCount: results.filter(r => r.success).length,
      errorCount: results.filter(r => !r.success).length
    });
  } catch (error) {
    console.error('Bulk upload error:', error);
    res.status(500).json({ message: 'Error during bulk upload' });
  }
});

// Calculate candidate scores (simple heuristic)
function calculateScores(parsedData, jobId) {
  const scores = { overall: 0, skills: 0, experience: 0, education: 0, keywords: 0 };
  const skillsCount = parsedData.skills ? parsedData.skills.length : 0;
  scores.skills = Math.min(skillsCount * 10, 100);
  const experience = parsedData.experience || 0;
  scores.experience = Math.min(experience * 20, 100);
  const educationCount = parsedData.education ? parsedData.education.length : 0;
  scores.education = Math.min(educationCount * 25, 100);
  const keywordCount = parsedData.skills ? parsedData.skills.length : 0;
  scores.keywords = Math.min(keywordCount * 8, 100);
  scores.overall = Math.round((scores.skills * 0.3) + (scores.experience * 0.25) + (scores.education * 0.2) + (scores.keywords * 0.25));
  return scores;
}

module.exports = router;