const Resume = require('../models/Resume');

// @desc    Create new resume
// @route   POST /api/resumes
const createResume = async (req, res) => {
  try {
    const resume = await Resume.create({
      userId: req.user._id,
      title: req.body.title || 'Untitled Resume',
      template: req.body.template || 'modern',
      personalInfo: req.body.personalInfo || {},
      experience: req.body.experience || [],
      education: req.body.education || [],
      skills: req.body.skills || [],
      projects: req.body.projects || [],
      certifications: req.body.certifications || []
    });

    res.status(201).json(resume);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Server error creating resume' });
  }
};

// @desc    Get all resumes for current user
// @route   GET /api/resumes
const getResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.user._id })
      .sort({ updatedAt: -1 })
      .select('title template personalInfo.fullName updatedAt createdAt');

    res.json(resumes);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching resumes' });
  }
};

// @desc    Get single resume
// @route   GET /api/resumes/:id
const getResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    res.json(resume);
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Resume not found' });
    }
    res.status(500).json({ message: 'Server error fetching resume' });
  }
};

// @desc    Update resume
// @route   PUT /api/resumes/:id
const updateResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    // Update fields
    const allowedFields = ['title', 'template', 'personalInfo', 'experience', 'education', 'skills', 'projects', 'certifications'];
    
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        resume[field] = req.body[field];
      }
    });

    const updatedResume = await resume.save();
    res.json(updatedResume);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Server error updating resume' });
  }
};

// @desc    Delete resume
// @route   DELETE /api/resumes/:id
const deleteResume = async (req, res) => {
  try {
    const resume = await Resume.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    res.json({ message: 'Resume deleted successfully' });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Resume not found' });
    }
    res.status(500).json({ message: 'Server error deleting resume' });
  }
};

module.exports = { createResume, getResumes, getResume, updateResume, deleteResume };
