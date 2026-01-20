const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Project = require('../models/Project');
const Evaluation = require('../models/Evaluation');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/admin/dashboard
// @desc    Get dashboard statistics
// @access  Private (Admin only)
router.get('/dashboard', protect, authorize('admin'), async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalEvaluators = await User.countDocuments({ role: 'evaluator' });
    const totalProjects = await Project.countDocuments();
    const pendingProjects = await Project.countDocuments({ status: 'pending' });
    const evaluatedProjects = await Project.countDocuments({ status: 'evaluated' });
    const totalEvaluations = await Evaluation.countDocuments();

    // Recent projects
    const recentProjects = await Project.find()
      .populate('student', 'name email')
      .sort({ submittedAt: -1 })
      .limit(5);

    // Grade distribution
    const gradeDistribution = await Project.aggregate([
      { $match: { finalGrade: { $ne: '' } } },
      { $group: { _id: '$finalGrade', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      statistics: {
        totalUsers,
        totalStudents,
        totalEvaluators,
        totalProjects,
        pendingProjects,
        evaluatedProjects,
        totalEvaluations
      },
      recentProjects,
      gradeDistribution
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard data'
    });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Private (Admin only)
router.get('/users', protect, authorize('admin'), async (req, res) => {
  try {
    const { role, isActive } = req.query;
    
    let filter = {};
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });

    res.json({
      success: true,
      count: users.length,
      users
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users'
    });
  }
});

// @route   GET /api/admin/user/:id
// @desc    Get single user
// @access  Private (Admin only)
router.get('/user/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get user's projects if student
    let projects = [];
    if (user.role === 'student') {
      projects = await Project.find({ student: user._id });
    }

    // Get user's evaluations if evaluator
    let evaluations = [];
    if (user.role === 'evaluator') {
      evaluations = await Evaluation.find({ evaluator: user._id });
    }

    res.json({
      success: true,
      user,
      projects,
      evaluations
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user'
    });
  }
});

// @route   PUT /api/admin/user/:id
// @desc    Update user
// @access  Private (Admin only)
router.put('/user/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const { name, email, role, phone, department, rollNumber, isActive } = req.body;

    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Update fields
    if (name) user.name = name;
    if (email) user.email = email;
    if (role) user.role = role;
    if (phone) user.phone = phone;
    if (department) user.department = department;
    if (rollNumber) user.rollNumber = rollNumber;
    if (isActive !== undefined) user.isActive = isActive;

    await user.save();

    res.json({
      success: true,
      message: 'User updated successfully',
      user
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error updating user'
    });
  }
});

// @route   DELETE /api/admin/user/:id
// @desc    Delete user
// @access  Private (Admin only)
router.delete('/user/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    await user.deleteOne();

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error deleting user'
    });
  }
});

// @route   GET /api/admin/reports
// @desc    Generate reports
// @access  Private (Admin only)
router.get('/reports', protect, authorize('admin'), async (req, res) => {
  try {
    const { type, startDate, endDate } = req.query;

    let report = {};

    if (type === 'projects') {
      const filter = {};
      if (startDate && endDate) {
        filter.submittedAt = { $gte: new Date(startDate), $lte: new Date(endDate) };
      }

      const projects = await Project.find(filter)
        .populate('student', 'name email department')
        .populate('evaluations');

      report = {
        type: 'Projects Report',
        totalProjects: projects.length,
        projects
      };
    } else if (type === 'evaluations') {
      const filter = {};
      if (startDate && endDate) {
        filter.evaluatedAt = { $gte: new Date(startDate), $lte: new Date(endDate) };
      }

      const evaluations = await Evaluation.find(filter)
        .populate('project')
        .populate('evaluator', 'name email');

      report = {
        type: 'Evaluations Report',
        totalEvaluations: evaluations.length,
        evaluations
      };
    } else {
      // Overall report
      const totalProjects = await Project.countDocuments();
      const totalEvaluations = await Evaluation.countDocuments();
      const avgScore = await Evaluation.aggregate([
        { $group: { _id: null, avgScore: { $avg: '$totalScore' } } }
      ]);

      report = {
        type: 'Overall Report',
        totalProjects,
        totalEvaluations,
        averageScore: avgScore[0]?.avgScore || 0
      };
    }

    res.json({
      success: true,
      report
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error generating report'
    });
  }
});

module.exports = router;
