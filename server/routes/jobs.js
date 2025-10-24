const express = require('express');
const { getDatabase } = require('../database/init');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Create job posting
router.post('/', authenticateToken, (req, res) => {
  try {
    const { title, description, requirements, location, salary_range, company } = req.body;

    if (!title || !description || !requirements || !company) {
      return res.status(400).json({ 
        error: 'Title, description, requirements, and company are required' 
      });
    }

    const db = getDatabase();
    db.run(
      `INSERT INTO jobs (title, description, requirements, location, salary_range, 
       company, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [title, description, requirements, location, salary_range, company, req.user.id],
      function(err) {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({ error: 'Failed to create job posting' });
        }

        res.status(201).json({
          message: 'Job posting created successfully',
          jobId: this.lastID
        });
      }
    );
  } catch (error) {
    console.error('Job creation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all job postings
router.get('/', authenticateToken, (req, res) => {
  const { status = 'active', page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;

  const db = getDatabase();
  db.all(
    `SELECT j.*, u.name as created_by_name,
     (SELECT COUNT(*) FROM resumes WHERE job_id = j.id) as resume_count,
     (SELECT COUNT(*) FROM shortlist WHERE job_id = j.id AND status = 'shortlisted') as shortlisted_count
     FROM jobs j
     LEFT JOIN users u ON j.created_by = u.id
     WHERE j.status = ?
     ORDER BY j.created_at DESC
     LIMIT ? OFFSET ?`,
    [status, parseInt(limit), parseInt(offset)],
    (err, rows) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Failed to fetch jobs' });
      }

      // Get total count
      db.get(
        'SELECT COUNT(*) as total FROM jobs WHERE status = ?',
        [status],
        (err, countResult) => {
          if (err) {
            console.error('Count error:', err);
            return res.status(500).json({ error: 'Failed to get count' });
          }

          res.json({
            jobs: rows,
            pagination: {
              page: parseInt(page),
              limit: parseInt(limit),
              total: countResult.total,
              pages: Math.ceil(countResult.total / limit)
            }
          });
        }
      );
    }
  );
});

// Get single job posting
router.get('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const db = getDatabase();

  db.get(
    `SELECT j.*, u.name as created_by_name
     FROM jobs j
     LEFT JOIN users u ON j.created_by = u.id
     WHERE j.id = ?`,
    [id],
    (err, row) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Failed to fetch job' });
      }

      if (!row) {
        return res.status(404).json({ error: 'Job not found' });
      }

      res.json(row);
    }
  );
});

// Update job posting
router.put('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const { title, description, requirements, location, salary_range, company, status } = req.body;

  const db = getDatabase();
  db.run(
    `UPDATE jobs SET title = ?, description = ?, requirements = ?, location = ?, 
     salary_range = ?, company = ?, status = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ? AND created_by = ?`,
    [title, description, requirements, location, salary_range, company, status, id, req.user.id],
    function(err) {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Failed to update job' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: 'Job not found or access denied' });
      }

      res.json({ message: 'Job posting updated successfully' });
    }
  );
});

// Delete job posting
router.delete('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const db = getDatabase();

  db.run(
    'DELETE FROM jobs WHERE id = ? AND created_by = ?',
    [id, req.user.id],
    function(err) {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Failed to delete job' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: 'Job not found or access denied' });
      }

      res.json({ message: 'Job posting deleted successfully' });
    }
  );
});

// Get job statistics
router.get('/:id/stats', authenticateToken, (req, res) => {
  const { id } = req.params;
  const db = getDatabase();

  db.get(
    `SELECT 
       COUNT(*) as total_resumes,
       COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_resumes,
       COUNT(CASE WHEN status = 'reviewed' THEN 1 END) as reviewed_resumes,
       COUNT(CASE WHEN status = 'shortlisted' THEN 1 END) as shortlisted_resumes,
       COUNT(CASE WHEN status = 'rejected' THEN 1 END) as rejected_resumes,
       AVG(score) as average_score
     FROM resumes 
     WHERE job_id = ?`,
    [id],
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