const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const { getDatabase } = require('../database/init');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '..', 'uploads', 'resumes');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.doc', '.docx', '.txt'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOC, DOCX, and TXT files are allowed.'));
    }
  }
});

// Extract text from different file types
const extractText = async (filePath, fileType) => {
  try {
    if (fileType === '.pdf') {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(dataBuffer);
      return data.text;
    } else if (fileType === '.docx') {
      const result = await mammoth.extractRawText({ path: filePath });
      return result.value;
    } else if (fileType === '.txt') {
      return fs.readFileSync(filePath, 'utf8');
    }
    return '';
  } catch (error) {
    console.error('Text extraction error:', error);
    return '';
  }
};

// Parse resume content and extract structured data
const parseResumeContent = (text) => {
  const skills = [];
  const experience = [];
  const education = [];
  const contactInfo = {};

  // Extract email
  const emailMatch = text.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/);
  if (emailMatch) contactInfo.email = emailMatch[0];

  // Extract phone
  const phoneMatch = text.match(/(\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})/);
  if (phoneMatch) contactInfo.phone = phoneMatch[0];

  // Extract skills (common technical skills)
  const skillKeywords = [
    'JavaScript', 'Python', 'Java', 'React', 'Node.js', 'SQL', 'MongoDB',
    'AWS', 'Docker', 'Kubernetes', 'Git', 'Agile', 'Scrum', 'Machine Learning',
    'Data Analysis', 'Project Management', 'Leadership', 'Communication',
    'Problem Solving', 'Teamwork', 'Time Management', 'Critical Thinking'
  ];

  skillKeywords.forEach(skill => {
    if (text.toLowerCase().includes(skill.toLowerCase())) {
      skills.push(skill);
    }
  });

  // Extract experience years (rough estimation)
  const experienceMatch = text.match(/(\d+)\+?\s*(years?|yrs?)\s*(of\s*)?(experience|exp)/i);
  const experienceYears = experienceMatch ? parseInt(experienceMatch[1]) : 0;

  return {
    skills: skills.join(', '),
    experienceYears,
    education: 'Extracted from resume',
    contactInfo: JSON.stringify(contactInfo)
  };
};

// Upload resume
router.post('/upload', authenticateToken, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { jobId } = req.body;
    const filePath = req.file.path;
    const fileType = path.extname(req.file.originalname).toLowerCase();

    // Extract text content
    const extractedText = await extractText(filePath, fileType);
    
    // Parse resume content
    const parsedData = parseResumeContent(extractedText);

    const db = getDatabase();
    db.run(
      `INSERT INTO resumes (filename, original_name, file_path, file_size, file_type, 
       extracted_text, parsed_content, skills, experience_years, education, contact_info, 
       job_id, uploaded_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.file.filename,
        req.file.originalname,
        filePath,
        req.file.size,
        fileType,
        extractedText,
        JSON.stringify(parsedData),
        parsedData.skills,
        parsedData.experienceYears,
        parsedData.education,
        parsedData.contactInfo,
        jobId || null,
        req.user.id
      ],
      function(err) {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({ error: 'Failed to save resume' });
        }

        res.json({
          message: 'Resume uploaded successfully',
          resumeId: this.lastID,
          extractedText: extractedText.substring(0, 500) + '...' // Preview
        });
      }
    );
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to process resume' });
  }
});

// Get all resumes
router.get('/', authenticateToken, (req, res) => {
  const { jobId, status, page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;

  let query = `
    SELECT r.*, j.title as job_title, u.name as uploaded_by_name
    FROM resumes r
    LEFT JOIN jobs j ON r.job_id = j.id
    LEFT JOIN users u ON r.uploaded_by = u.id
    WHERE 1=1
  `;
  const params = [];

  if (jobId) {
    query += ' AND r.job_id = ?';
    params.push(jobId);
  }

  if (status) {
    query += ' AND r.status = ?';
    params.push(status);
  }

  query += ' ORDER BY r.created_at DESC LIMIT ? OFFSET ?';
  params.push(parseInt(limit), parseInt(offset));

  const db = getDatabase();
  db.all(query, params, (err, rows) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Failed to fetch resumes' });
    }

    // Get total count
    let countQuery = 'SELECT COUNT(*) as total FROM resumes WHERE 1=1';
    const countParams = [];
    
    if (jobId) {
      countQuery += ' AND job_id = ?';
      countParams.push(jobId);
    }
    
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
        resumes: rows,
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

// Get single resume
router.get('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const db = getDatabase();

  db.get(
    `SELECT r.*, j.title as job_title, u.name as uploaded_by_name
     FROM resumes r
     LEFT JOIN jobs j ON r.job_id = j.id
     LEFT JOIN users u ON r.uploaded_by = u.id
     WHERE r.id = ?`,
    [id],
    (err, row) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Failed to fetch resume' });
      }

      if (!row) {
        return res.status(404).json({ error: 'Resume not found' });
      }

      res.json(row);
    }
  );
});

// Update resume status
router.patch('/:id/status', authenticateToken, (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['pending', 'reviewed', 'shortlisted', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  const db = getDatabase();
  db.run(
    'UPDATE resumes SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [status, id],
    function(err) {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Failed to update resume' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: 'Resume not found' });
      }

      res.json({ message: 'Resume status updated successfully' });
    }
  );
});

// Delete resume
router.delete('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const db = getDatabase();

  // First get the file path
  db.get('SELECT file_path FROM resumes WHERE id = ?', [id], (err, row) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Database error' });
    }

    if (!row) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    // Delete file from filesystem
    if (fs.existsSync(row.file_path)) {
      fs.unlinkSync(row.file_path);
    }

    // Delete from database
    db.run('DELETE FROM resumes WHERE id = ?', [id], function(err) {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Failed to delete resume' });
      }

      res.json({ message: 'Resume deleted successfully' });
    });
  });
});

module.exports = router;