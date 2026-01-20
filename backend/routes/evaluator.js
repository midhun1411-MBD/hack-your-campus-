const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const Evaluation = require('../models/Evaluation');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/evaluator/projects
// @desc    Get all projects for evaluation
// @access  Private (Evaluator only)
router.get('/projects', protect, authorize('evaluator', 'admin'), async (req, res) => {
  try {
    const { status } = req.query;
    
    let filter = {};
    if (status) {
      filter.status = status;
    }

    const projects = await Project.find(filter)
      .populate('student', 'name email department rollNumber')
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

// @route   GET /api/evaluator/project/:id
// @desc    Get single project for evaluation
// @access  Private (Evaluator only)
router.get('/project/:id', protect, authorize('evaluator', 'admin'), async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('student', 'name email department rollNumber phone')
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

// @route   POST /api/evaluator/evaluate/:projectId
// @desc    Submit evaluation for a project
// @access  Private (Evaluator only)
router.post('/evaluate/:projectId', protect, authorize('evaluator', 'admin'), async (req, res) => {
  try {
    const { criteria, feedback, strengths, improvements } = req.body;

    // Validate criteria scores
    const { innovation, implementation, functionality, documentation, presentation } = criteria;
    if (innovation < 0 || innovation > 20 ||
        implementation < 0 || implementation > 25 ||
        functionality < 0 || functionality > 25 ||
        documentation < 0 || documentation > 15 ||
        presentation < 0 || presentation > 15) {
      return res.status(400).json({
        success: false,
        message: 'Invalid criteria scores'
      });
    }

    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Check if evaluator already evaluated this project
    const existingEvaluation = await Evaluation.findOne({
      project: project._id,
      evaluator: req.user._id
    });

    if (existingEvaluation) {
      return res.status(400).json({
        success: false,
        message: 'You have already evaluated this project'
      });
    }

    // Create evaluation
    const evaluation = await Evaluation.create({
      project: project._id,
      evaluator: req.user._id,
      evaluatorName: req.user.name,
      criteria,
      feedback,
      strengths,
      improvements
    });

    // Update project
    project.evaluations.push(evaluation._id);
    project.status = 'evaluated';
    
    // Calculate average score if multiple evaluations
    const allEvaluations = await Evaluation.find({ project: project._id });
    const avgScore = allEvaluations.reduce((sum, e) => sum + e.totalScore, 0) / allEvaluations.length;
    
    project.finalScore = Math.round(avgScore);
    
    // Assign final grade
    if (project.finalScore >= 90) project.finalGrade = 'A+';
    else if (project.finalScore >= 85) project.finalGrade = 'A';
    else if (project.finalScore >= 80) project.finalGrade = 'B+';
    else if (project.finalScore >= 70) project.finalGrade = 'B';
    else if (project.finalScore >= 60) project.finalGrade = 'C';
    else if (project.finalScore >= 50) project.finalGrade = 'D';
    else project.finalGrade = 'F';

    await project.save();

    res.status(201).json({
      success: true,
      message: 'Evaluation submitted successfully',
      evaluation,
      project: {
        finalScore: project.finalScore,
        finalGrade: project.finalGrade
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error submitting evaluation',
      error: error.message
    });
  }
});

// @route   GET /api/evaluator/my-evaluations
// @desc    Get all evaluations done by the evaluator
// @access  Private (Evaluator only)
router.get('/my-evaluations', protect, authorize('evaluator', 'admin'), async (req, res) => {
  try {
    const evaluations = await Evaluation.find({ evaluator: req.user._id })
      .populate('project')
      .sort({ evaluatedAt: -1 });

    res.json({
      success: true,
      count: evaluations.length,
      evaluations
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching evaluations'
    });
  }
});

// @route   PUT /api/evaluator/evaluation/:id
// @desc    Update evaluation
// @access  Private (Evaluator only)
router.put('/evaluation/:id', protect, authorize('evaluator', 'admin'), async (req, res) => {
  try {
    const evaluation = await Evaluation.findOne({
      _id: req.params.id,
      evaluator: req.user._id
    });

    if (!evaluation) {
      return res.status(404).json({
        success: false,
        message: 'Evaluation not found'
      });
    }

    const { criteria, feedback, strengths, improvements } = req.body;

    if (criteria) evaluation.criteria = criteria;
    if (feedback) evaluation.feedback = feedback;
    if (strengths) evaluation.strengths = strengths;
    if (improvements) evaluation.improvements = improvements;

    await evaluation.save();

    // Recalculate project score
    const project = await Project.findById(evaluation.project);
    const allEvaluations = await Evaluation.find({ project: project._id });
    const avgScore = allEvaluations.reduce((sum, e) => sum + e.totalScore, 0) / allEvaluations.length;
    
    project.finalScore = Math.round(avgScore);
    
    if (project.finalScore >= 90) project.finalGrade = 'A+';
    else if (project.finalScore >= 85) project.finalGrade = 'A';
    else if (project.finalScore >= 80) project.finalGrade = 'B+';
    else if (project.finalScore >= 70) project.finalGrade = 'B';
    else if (project.finalScore >= 60) project.finalGrade = 'C';
    else if (project.finalScore >= 50) project.finalGrade = 'D';
    else project.finalGrade = 'F';

    await project.save();

    res.json({
      success: true,
      message: 'Evaluation updated successfully',
      evaluation
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error updating evaluation'
    });
  }
});

module.exports = router;
