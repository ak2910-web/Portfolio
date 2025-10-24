const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const Candidate = require('../models/Candidate');
const ResumeParser = require('../utils/resumeParser');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF and Word documents are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// @route   POST /api/resumes/upload
// @desc    Upload and parse resume
// @access  Private
router.post('/upload', auth, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { name, email, phone, jobPosition } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required' });
    }

    // Parse the resume
    const parsedData = await ResumeParser.parseResume(req.file.path, req.file.mimetype);

    // Create candidate record
    const candidate = new Candidate({
      name,
      email,
      phone: phone || '',
      resume: {
        originalName: req.file.originalname,
        fileName: req.file.filename,
        filePath: req.file.path,
        fileSize: req.file.size,
        mimeType: req.file.mimetype
      },
      parsedData,
      jobPosition: jobPosition || '',
      addedBy: req.user._id
    });

    await candidate.save();

    res.status(201).json({
      message: 'Resume uploaded and parsed successfully',
      candidate: {
        id: candidate._id,
        name: candidate.name,
        email: candidate.email,
        status: candidate.status,
        parsedData: candidate.parsedData,
        resume: {
          originalName: candidate.resume.originalName,
          fileSize: candidate.resume.fileSize
        }
      }
    });
  } catch (error) {
    console.error('Resume upload error:', error);
    
    // Clean up uploaded file if candidate creation failed
    if (req.file) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.error('Error deleting uploaded file:', unlinkError);
      }
    }

    if (error.message === 'Only PDF and Word documents are allowed') {
      return res.status(400).json({ message: error.message });
    }

    res.status(500).json({ message: 'Server error during resume upload' });
  }
});

// @route   GET /api/resumes
// @desc    Get all resumes with filtering and pagination
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      search,
      skills,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = { addedBy: req.user._id };

    // Filter by status
    if (status && status !== 'all') {
      query.status = status;
    }

    // Search functionality
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { 'parsedData.skills': { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by skills
    if (skills) {
      const skillArray = skills.split(',').map(skill => skill.trim());
      query['parsedData.skills'] = { $in: skillArray };
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const candidates = await Candidate.find(query)
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('addedBy', 'name email')
      .select('-resume.filePath');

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
    console.error('Get resumes error:', error);
    res.status(500).json({ message: 'Server error while fetching resumes' });
  }
});

// @route   GET /api/resumes/:id
// @desc    Get single resume
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const candidate = await Candidate.findOne({
      _id: req.params.id,
      addedBy: req.user._id
    }).populate('addedBy', 'name email');

    if (!candidate) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    res.json({ candidate });
  } catch (error) {
    console.error('Get resume error:', error);
    res.status(500).json({ message: 'Server error while fetching resume' });
  }
});

// @route   PUT /api/resumes/:id/status
// @desc    Update candidate status
// @access  Private
router.put('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;

    if (!['new', 'reviewed', 'shortlisted', 'rejected', 'hired'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const candidate = await Candidate.findOneAndUpdate(
      { _id: req.params.id, addedBy: req.user._id },
      { status },
      { new: true }
    );

    if (!candidate) {
      return res.status(404).json({ message: 'Resume not found' });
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
    res.status(500).json({ message: 'Server error while updating status' });
  }
});

// @route   PUT /api/resumes/:id/rating
// @desc    Update candidate rating
// @access  Private
router.put('/:id/rating', auth, async (req, res) => {
  try {
    const { rating } = req.body;

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    const candidate = await Candidate.findOneAndUpdate(
      { _id: req.params.id, addedBy: req.user._id },
      { rating },
      { new: true }
    );

    if (!candidate) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    res.json({
      message: 'Rating updated successfully',
      candidate: {
        id: candidate._id,
        name: candidate.name,
        rating: candidate.rating
      }
    });
  } catch (error) {
    console.error('Update rating error:', error);
    res.status(500).json({ message: 'Server error while updating rating' });
  }
});

// @route   POST /api/resumes/:id/notes
// @desc    Add note to candidate
// @access  Private
router.post('/:id/notes', auth, async (req, res) => {
  try {
    const { note } = req.body;

    if (!note || note.trim().length === 0) {
      return res.status(400).json({ message: 'Note is required' });
    }

    const candidate = await Candidate.findOneAndUpdate(
      { _id: req.params.id, addedBy: req.user._id },
      {
        $push: {
          notes: {
            note: note.trim(),
            addedBy: req.user._id
          }
        }
      },
      { new: true }
    );

    if (!candidate) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    res.json({
      message: 'Note added successfully',
      candidate: {
        id: candidate._id,
        notes: candidate.notes
      }
    });
  } catch (error) {
    console.error('Add note error:', error);
    res.status(500).json({ message: 'Server error while adding note' });
  }
});

// @route   DELETE /api/resumes/:id
// @desc    Delete resume
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const candidate = await Candidate.findOne({
      _id: req.params.id,
      addedBy: req.user._id
    });

    if (!candidate) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    // Delete the file
    try {
      await fs.unlink(candidate.resume.filePath);
    } catch (fileError) {
      console.error('Error deleting file:', fileError);
    }

    await Candidate.findByIdAndDelete(req.params.id);

    res.json({ message: 'Resume deleted successfully' });
  } catch (error) {
    console.error('Delete resume error:', error);
    res.status(500).json({ message: 'Server error while deleting resume' });
  }
});

module.exports = router;