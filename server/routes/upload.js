const express = require('express');
const upload = require('../utils/fileUpload');
const resumeParser = require('../utils/resumeParser');
const Candidate = require('../models/Candidate');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Upload resume
router.post('/resume', auth, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { name, email, phone, jobId } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required' });
    }

    // Check if candidate already exists
    let candidate = await Candidate.findOne({ email });
    
    if (candidate) {
      // Update existing candidate
      candidate.resumeFile = {
        filename: req.file.filename,
        originalName: req.file.originalname,
        path: req.file.path,
        size: req.file.size,
        mimetype: req.file.mimetype
      };
      
      // Re-parse resume
      const parsedData = await resumeParser.parseResume(req.file.path, req.file.mimetype);
      candidate.parsedData = parsedData;
      
      // Recalculate scores
      candidate.scores = calculateScores(parsedData, jobId);
      
      await candidate.save();
    } else {
      // Parse resume
      const parsedData = await resumeParser.parseResume(req.file.path, req.file.mimetype);
      
      // Calculate scores
      const scores = calculateScores(parsedData, jobId);
      
      // Create new candidate
      candidate = new Candidate({
        name,
        email,
        phone,
        resumeFile: {
          filename: req.file.filename,
          originalName: req.file.originalname,
          path: req.file.path,
          size: req.file.size,
          mimetype: req.file.mimetype
        },
        parsedData,
        scores,
        source: 'upload'
      });

      if (jobId) {
        candidate.jobApplications.push({
          jobId,
          status: 'applied'
        });
      }

      await candidate.save();
    }

    res.status(201).json({
      message: 'Resume uploaded and parsed successfully',
      candidate: {
        id: candidate._id,
        name: candidate.name,
        email: candidate.email,
        scores: candidate.scores,
        parsedData: candidate.parsedData,
        status: candidate.status
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Error uploading resume' });
  }
});

// Bulk upload resumes
router.post('/resumes', auth, upload.array('resumes', 10), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No files uploaded' });
    }

    const { jobId } = req.body;
    const results = [];

    for (const file of req.files) {
      try {
        // Extract name and email from filename or use defaults
        const name = file.originalname.split('.')[0] || 'Unknown';
        const email = `${name.toLowerCase().replace(/\s+/g, '.')}@example.com`;
        
        // Parse resume
        const parsedData = await resumeParser.parseResume(file.path, file.mimetype);
        
        // Calculate scores
        const scores = calculateScores(parsedData, jobId);
        
        // Create candidate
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
          candidate.jobApplications.push({
            jobId,
            status: 'applied'
          });
        }

        await candidate.save();
        
        results.push({
          success: true,
          candidate: {
            id: candidate._id,
            name: candidate.name,
            scores: candidate.scores
          }
        });
      } catch (error) {
        results.push({
          success: false,
          filename: file.originalname,
          error: error.message
        });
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

// Calculate candidate scores
function calculateScores(parsedData, jobId) {
  const scores = {
    overall: 0,
    skills: 0,
    experience: 0,
    education: 0,
    keywords: 0
  };

  // Skills score (0-100)
  const skillsCount = parsedData.skills ? parsedData.skills.length : 0;
  scores.skills = Math.min(skillsCount * 10, 100);

  // Experience score (0-100)
  const experience = parsedData.experience || 0;
  scores.experience = Math.min(experience * 20, 100);

  // Education score (0-100)
  const educationCount = parsedData.education ? parsedData.education.length : 0;
  scores.education = Math.min(educationCount * 25, 100);

  // Keywords score (0-100) - based on relevant keywords found
  const keywordCount = parsedData.skills ? parsedData.skills.length : 0;
  scores.keywords = Math.min(keywordCount * 8, 100);

  // Overall score (weighted average)
  scores.overall = Math.round(
    (scores.skills * 0.3) +
    (scores.experience * 0.25) +
    (scores.education * 0.2) +
    (scores.keywords * 0.25)
  );

  return scores;
}

module.exports = router;