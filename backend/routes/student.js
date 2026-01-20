const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// @route   POST /api/student/submit
// @desc    Submit a new project
// @access  Private (Student only)
router.post('/submit', protect, authorize('student'), upload.array('files', 5), async (req, res) => {
  try {
    const { title, description, category, githubLink, demoLink } = req.body;

    // Process uploaded files
    const files = req.files ? req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      path: file.path,
      size: file.size
    })) : [];

    const project = await Project.create({
      title,
      description,
      category,
      githubLink,
      demoLink,
      student: req.user._id,
      studentName: req.user.name,
      studentEmail: req.user.email,
      files
    });

    res.status(201).json({
      success: true,
      message: 'Project submitted successfully',
      project
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error submitting project',
      error: error.message
    });
  }
});

// @route   GET /api/student/projects
// @desc    Get all projects submitted by the student
// @access  Private (Student only)
router.get('/projects', protect, authorize('student'), async (req, res) => {
  try {
    const projects = await Project.find({ student: req.user._id })
      .populate('evaluations')
      .sort({ submittedAt: -1 });

    res.json({
      success: true,
      count: projects.length,
      projects
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching projects'
    });
  }
});

// @route   GET /api/student/project/:id
// @desc    Get single project details
// @access  Private (Student only)
router.get('/project/:id', protect, authorize('student'), async (req, res) => {
  try {
    const project = await Project.findOne({ 
      _id: req.params.id, 
      student: req.user._id 
    }).populate({
      path: 'evaluations',
      populate: { path: 'evaluator', select: 'name email' }
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    res.json({
      success: true,
      project
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching project'
    });
  }
});

// @route   PUT /api/student/project/:id
// @desc    Update project (only if not evaluated)
// @access  Private (Student only)
router.put('/project/:id', protect, authorize('student'), upload.array('files', 5), async (req, res) => {
  try {
    const project = await Project.findOne({ 
      _id: req.params.id, 
      student: req.user._id 
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    if (project.status === 'evaluated') {
      return res.status(400).json({
        success: false,
        message: 'Cannot update evaluated project'
      });
    }

    const { title, description, category, githubLink, demoLink } = req.body;

    // Update fields
    if (title) project.title = title;
    if (description) project.description = description;
    if (category) project.category = category;
    if (githubLink) project.githubLink = githubLink;
    if (demoLink) project.demoLink = demoLink;

    // Add new files if uploaded
    if (req.files && req.files.length > 0) {
      const newFiles = req.files.map(file => ({
        filename: file.filename,
        originalName: file.originalname,
        path: file.path,
        size: file.size
      }));
      project.files.push(...newFiles);
    }

    await project.save();

    res.json({
      success: true,
      message: 'Project updated successfully',
      project
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error updating project'
    });
  }
});

// @route   DELETE /api/student/project/:id
// @desc    Delete project (only if not evaluated)
// @access  Private (Student only)
router.delete('/project/:id', protect, authorize('student'), async (req, res) => {
  try {
    const project = await Project.findOne({ 
      _id: req.params.id, 
      student: req.user._id 
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    if (project.status === 'evaluated') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete evaluated project'
      });
    }

    await project.deleteOne();

    res.json({
      success: true,
      message: 'Project deleted successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error deleting project'
    });
  }
});

module.exports = router;
