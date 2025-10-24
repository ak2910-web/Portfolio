const express = require('express');
const { getDatabase } = require('../database/init');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Calculate resume score based on job requirements
const calculateResumeScore = (resume, job) => {
  let score = 0;
  const maxScore = 100;

  // Extract skills from resume and job requirements
  const resumeSkills = resume.skills ? resume.skills.toLowerCase().split(',').map(s => s.trim()) : [];
  const jobRequirements = job.requirements.toLowerCase();
  
  // Skill matching (40 points)
  const skillKeywords = [
    'javascript', 'python', 'java', 'react', 'node.js', 'sql', 'mongodb',
    'aws', 'docker', 'kubernetes', 'git', 'agile', 'scrum', 'machine learning',
    'data analysis', 'project management', 'leadership', 'communication',
    'problem solving', 'teamwork', 'time management', 'critical thinking'
  ];

  let matchedSkills = 0;
  skillKeywords.forEach(skill => {
    if (resumeSkills.includes(skill) && jobRequirements.includes(skill)) {
      matchedSkills++;
    }
  });

  score += Math.min((matchedSkills / skillKeywords.length) * 40, 40);

  // Experience matching (30 points)
  const requiredExperience = extractExperienceFromJob(job.requirements);
  const resumeExperience = resume.experience_years || 0;
  
  if (requiredExperience > 0) {
    if (resumeExperience >= requiredExperience) {
      score += 30;
    } else {
      score += (resumeExperience / requiredExperience) * 30;
    }
  } else {
    score += 15; // Default score if no specific experience required
  }

  // Education matching (20 points)
  const educationKeywords = ['bachelor', 'master', 'phd', 'degree', 'university', 'college'];
  const hasEducation = educationKeywords.some(keyword => 
    job.requirements.toLowerCase().includes(keyword) && 
    resume.education && resume.education.toLowerCase().includes(keyword)
  );
  
  if (hasEducation) {
    score += 20;
  } else {
    score += 10; // Default score
  }

  // Contact information completeness (10 points)
  const contactInfo = resume.contact_info ? JSON.parse(resume.contact_info) : {};
  if (contactInfo.email && contactInfo.phone) {
    score += 10;
  } else if (contactInfo.email || contactInfo.phone) {
    score += 5;
  }

  return Math.min(Math.round(score), maxScore);
};

// Extract required experience from job description
const extractExperienceFromJob = (requirements) => {
  const experienceMatch = requirements.match(/(\d+)\+?\s*(years?|yrs?)\s*(of\s*)?(experience|exp)/i);
  return experienceMatch ? parseInt(experienceMatch[1]) : 0;
};

// Auto-shortlist resumes for a job
router.post('/auto-shortlist/:jobId', authenticateToken, async (req, res) => {
  try {
    const { jobId } = req.params;
    const { threshold = 70 } = req.body; // Minimum score threshold

    const db = getDatabase();

    // Get job details
    db.get('SELECT * FROM jobs WHERE id = ?', [jobId], async (err, job) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Failed to fetch job' });
      }

      if (!job) {
        return res.status(404).json({ error: 'Job not found' });
      }

      // Get all resumes for this job
      db.all('SELECT * FROM resumes WHERE job_id = ?', [jobId], async (err, resumes) => {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({ error: 'Failed to fetch resumes' });
        }

        let shortlistedCount = 0;
        let processedCount = 0;

        for (const resume of resumes) {
          // Calculate score
          const score = calculateResumeScore(resume, job);
          
          // Update resume score
          db.run(
            'UPDATE resumes SET score = ? WHERE id = ?',
            [score, resume.id],
            (err) => {
              if (err) console.error('Error updating score:', err);
            }
          );

          // Determine status based on score
          let status = 'rejected';
          if (score >= threshold) {
            status = 'shortlisted';
            shortlistedCount++;
          } else if (score >= threshold * 0.7) {
            status = 'reviewed';
          }

          // Update shortlist table
          db.run(
            `INSERT OR REPLACE INTO shortlist (resume_id, job_id, score, status, shortlisted_by)
             VALUES (?, ?, ?, ?, ?)`,
            [resume.id, jobId, score, status, req.user.id],
            (err) => {
              if (err) console.error('Error updating shortlist:', err);
            }
          );

          processedCount++;
        }

        res.json({
          message: 'Auto-shortlisting completed',
          processed: processedCount,
          shortlisted: shortlistedCount,
          threshold: threshold
        });
      });
    });
  } catch (error) {
    console.error('Auto-shortlist error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get shortlisted resumes for a job
router.get('/job/:jobId', authenticateToken, (req, res) => {
  const { jobId } = req.params;
  const { status, page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;

  let query = `
    SELECT s.*, r.original_name, r.score as resume_score, r.skills, r.experience_years,
           r.contact_info, r.status as resume_status, u.name as shortlisted_by_name
    FROM shortlist s
    JOIN resumes r ON s.resume_id = r.id
    LEFT JOIN users u ON s.shortlisted_by = u.id
    WHERE s.job_id = ?
  `;
  const params = [jobId];

  if (status) {
    query += ' AND s.status = ?';
    params.push(status);
  }

  query += ' ORDER BY s.score DESC LIMIT ? OFFSET ?';
  params.push(parseInt(limit), parseInt(offset));

  const db = getDatabase();
  db.all(query, params, (err, rows) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Failed to fetch shortlisted resumes' });
    }

    // Get total count
    let countQuery = 'SELECT COUNT(*) as total FROM shortlist WHERE job_id = ?';
    const countParams = [jobId];
    
    if (status) {
      countQuery += ' AND status = ?';
      countParams.push(status);
    }

    db.get(countQuery, countParams, (err, countResult) => {
      if (err) {
        console.error('Count error:', err);
        return res.status(500).json({ error: 'Failed to get count' });
      }

      res.json({
        shortlisted: rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: countResult.total,
          pages: Math.ceil(countResult.total / limit)
        }
      });
    });
  });
});

// Update shortlist status
router.patch('/:id/status', authenticateToken, (req, res) => {
  const { id } = req.params;
  const { status, notes } = req.body;

  if (!['pending', 'shortlisted', 'rejected', 'hired'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  const db = getDatabase();
  db.run(
    'UPDATE shortlist SET status = ?, notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [status, notes, id],
    function(err) {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Failed to update shortlist' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: 'Shortlist entry not found' });
      }

      res.json({ message: 'Shortlist status updated successfully' });
    }
  );
});

// Get shortlist statistics
router.get('/stats/:jobId', authenticateToken, (req, res) => {
  const { jobId } = req.params;
  const db = getDatabase();

  db.get(
    `SELECT 
       COUNT(*) as total_candidates,
       COUNT(CASE WHEN status = 'shortlisted' THEN 1 END) as shortlisted_count,
       COUNT(CASE WHEN status = 'rejected' THEN 1 END) as rejected_count,
       COUNT(CASE WHEN status = 'hired' THEN 1 END) as hired_count,
       AVG(score) as average_score,
       MAX(score) as highest_score,
       MIN(score) as lowest_score
     FROM shortlist 
     WHERE job_id = ?`,
    [jobId],
    (err, row) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Failed to fetch statistics' });
      }

      res.json(row);
    }
  );
});

module.exports = router;