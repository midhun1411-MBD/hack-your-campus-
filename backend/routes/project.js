const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const { protect } = require('../middleware/auth');

// @route   GET /api/projects
// @desc    Get all projects (with filters)
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { status, category, student } = req.query;
    
    let filter = {};
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (student) filter.student = student;

    // If user is student, only show their projects
    if (req.user.role === 'student') {
      filter.student = req.user._id;
    }

    const projects = await Project.find(filter)
      .populate('student', 'name email department')
      .populate({
        path: 'evaluations',
        populate: { path: 'evaluator', select: 'name' }
      })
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

// @route   GET /api/projects/:id
// @desc    Get single project by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('student', 'name email department phone')
      .populate({
        path: 'evaluations',
        populate: { path: 'evaluator', select: 'name email' }
      });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Check authorization - students can only view their own projects
    if (req.user.role === 'student' && project.student._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this project'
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

// @route   GET /api/projects/search/:query
// @desc    Search projects by title or description
// @access  Private
router.get('/search/:query', protect, async (req, res) => {
  try {
    const searchQuery = req.params.query;
    
    let filter = {
      $or: [
        { title: { $regex: searchQuery, $options: 'i' } },
        { description: { $regex: searchQuery, $options: 'i' } }
      ]
    };

    // If user is student, only show their projects
    if (req.user.role === 'student') {
      filter.student = req.user._id;
    }

    const projects = await Project.find(filter)
      .populate('student', 'name email')
      .sort({ submittedAt: -1 })
      .limit(20);

    res.json({
      success: true,
      count: projects.length,
      projects
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error searching projects'
    });
  }
});

module.exports = router;
