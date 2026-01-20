const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Load environment variables
dotenv.config();

const app = express();

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: function (req, file, cb) {
    const allowedTypes = /pdf|ppt|pptx|doc|docx|zip|rar/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype) || 
                     file.mimetype === 'application/vnd.ms-powerpoint' ||
                     file.mimetype === 'application/vnd.openxmlformats-officedocument.presentationml.presentation' ||
                     file.mimetype === 'application/msword' ||
                     file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
                     file.mimetype === 'application/x-zip-compressed' ||
                     file.mimetype === 'application/x-rar-compressed';
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only PDF, PPT, DOC, ZIP, RAR files are allowed!'));
    }
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files with proper headers
app.use('/uploads', (req, res, next) => {
  // Set headers to force download for certain file types
  const ext = path.extname(req.path).toLowerCase();
  
  if (ext === '.ppt' || ext === '.pptx') {
    res.setHeader('Content-Type', 'application/vnd.ms-powerpoint');
    res.setHeader('Content-Disposition', `inline; filename="${path.basename(req.path)}"`);
  } else if (ext === '.doc' || ext === '.docx') {
    res.setHeader('Content-Type', 'application/msword');
    res.setHeader('Content-Disposition', `inline; filename="${path.basename(req.path)}"`);
  } else if (ext === '.pdf') {
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${path.basename(req.path)}"`);
  } else if (ext === '.zip') {
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${path.basename(req.path)}"`);
  } else if (ext === '.rar') {
    res.setHeader('Content-Type', 'application/x-rar-compressed');
    res.setHeader('Content-Disposition', `attachment; filename="${path.basename(req.path)}"`);
  }
  
  next();
}, express.static(uploadsDir));

// In-memory storage (for testing without MongoDB)
const users = [];
const projects = [];
let userIdCounter = 1;
let projectIdCounter = 1;

// Helper function to generate simple token
const generateSimpleToken = (userId) => {
  return Buffer.from(`user_${userId}_${Date.now()}`).toString('base64');
};

// Helper function to hash password (simple version)
const hashPassword = (password) => {
  return Buffer.from(password).toString('base64');
};

// Helper function to compare password
const comparePassword = (password, hashedPassword) => {
  return hashPassword(password) === hashedPassword;
};

// ===== AUTHENTICATION ROUTES =====

// Register
app.post('/api/auth/register', (req, res) => {
  try {
    const { name, email, password, role, phone, department, rollNumber } = req.body;

    // Validation
    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, password, and role'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }

    if (!['student', 'evaluator', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be student, evaluator, or admin'
      });
    }

    // Check if user exists
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Create user
    const user = {
      _id: userIdCounter++,
      name,
      email,
      password: hashPassword(password),
      role,
      phone: phone || '',
      department: department || '',
      rollNumber: rollNumber || '',
      isActive: true,
      createdAt: new Date()
    };

    users.push(user);

    // Generate token
    const token = generateSimpleToken(user._id);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration'
    });
  }
});

// Login
app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // Find user
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check password
    if (!comparePassword(password, user.password)) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if active
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated. Please contact admin.'
      });
    }

    // Generate token
    const token = generateSimpleToken(user._id);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
});

// Forgot Password - Get user info by email
app.post('/api/auth/forgot-password', (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email address'
      });
    }

    // Find user
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with this email address'
      });
    }

    // In a real app, you would send an email here
    // For now, we'll just return success
    res.json({
      success: true,
      message: 'Password reset instructions would be sent to your email',
      userExists: true,
      name: user.name,
      email: user.email
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Reset Password
app.post('/api/auth/reset-password', (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and new password'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }

    // Find user
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Update password
    user.password = hashPassword(newPassword);

    res.json({
      success: true,
      message: 'Password reset successfully! You can now login with your new password.'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Get current user
app.get('/api/auth/me', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized'
    });
  }

  // Simple token verification (decode userId from token)
  try {
    const decoded = Buffer.from(token, 'base64').toString();
    const userId = parseInt(decoded.split('_')[1]);
    const user = users.find(u => u._id === userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department
      }
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }
});

// ===== STUDENT ROUTES =====

// Get student's projects
app.get('/api/student/projects', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized' });
  }

  try {
    const decoded = Buffer.from(token, 'base64').toString();
    const userId = parseInt(decoded.split('_')[1]);
    
    const userProjects = projects.filter(p => p.student === userId);
    
    res.json({
      success: true,
      count: userProjects.length,
      projects: userProjects
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Submit project
app.post('/api/student/submit', upload.array('files', 10), (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized' });
  }

  try {
    const decoded = Buffer.from(token, 'base64').toString();
    const userId = parseInt(decoded.split('_')[1]);
    const user = users.find(u => u._id === userId);

    if (!user || user.role !== 'student') {
      return res.status(403).json({ success: false, message: 'Only students can submit projects' });
    }

    const { title, description, category, githubLink, demoLink } = req.body;

    // Get uploaded file information
    const uploadedFiles = req.files ? req.files.map(file => ({
      filename: file.filename,
      originalname: file.originalname,
      path: file.path,
      size: file.size,
      mimetype: file.mimetype,
      url: `/uploads/${file.filename}`
    })) : [];

    console.log('📤 Files uploaded:', uploadedFiles.length);
    uploadedFiles.forEach(file => {
      console.log(`   - ${file.originalname} → ${file.url}`);
    });

    const project = {
      _id: projectIdCounter++,
      title,
      description,
      category: category || 'Other',
      githubLink: githubLink || '',
      demoLink: demoLink || '',
      files: uploadedFiles, // Store file information
      student: userId,
      studentName: user.name,
      studentEmail: user.email,
      status: 'pending',
      submittedAt: new Date(),
      evaluations: [],
      finalGrade: '',
      finalScore: 0
    };

    projects.push(project);

    res.status(201).json({
      success: true,
      message: 'Project submitted successfully',
      project,
      filesUploaded: uploadedFiles.length
    });
  } catch (error) {
    console.error('Error submitting project:', error);
    res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
});

// ===== EVALUATOR ROUTES =====

// Get all projects
app.get('/api/evaluator/projects', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized' });
  }

  try {
    const decoded = Buffer.from(token, 'base64').toString();
    const userId = parseInt(decoded.split('_')[1]);
    const user = users.find(u => u._id === userId);

    if (!user || (user.role !== 'evaluator' && user.role !== 'admin')) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.json({
      success: true,
      count: projects.length,
      projects
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Evaluate a project
app.post('/api/evaluator/evaluate/:projectId', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized' });
  }

  try {
    const decoded = Buffer.from(token, 'base64').toString();
    const userId = parseInt(decoded.split('_')[1]);
    const user = users.find(u => u._id === userId);

    if (!user || (user.role !== 'evaluator' && user.role !== 'admin')) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const projectId = parseInt(req.params.projectId);
    const project = projects.find(p => p._id === projectId);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const { criteria, comments } = req.body;

    // Validate criteria
    if (!criteria || !criteria.innovation || !criteria.implementation || 
        !criteria.functionality || !criteria.documentation || !criteria.presentation) {
      return res.status(400).json({ 
        success: false, 
        message: 'All evaluation criteria are required' 
      });
    }

    // Calculate total score
    const totalScore = criteria.innovation + criteria.implementation + 
                       criteria.functionality + criteria.documentation + 
                       criteria.presentation;

    // Determine grade based on score
    let grade = 'F';
    if (totalScore >= 90) grade = 'A+';
    else if (totalScore >= 85) grade = 'A';
    else if (totalScore >= 80) grade = 'B+';
    else if (totalScore >= 75) grade = 'B';
    else if (totalScore >= 70) grade = 'C+';
    else if (totalScore >= 65) grade = 'C';
    else if (totalScore >= 60) grade = 'D';

    // Create evaluation
    const evaluation = {
      evaluator: userId,
      evaluatorName: user.name,
      evaluatorEmail: user.email,
      criteria,
      totalScore,
      grade,
      comments: comments || '',
      evaluatedAt: new Date()
    };

    // Add evaluation to project
    if (!project.evaluations) {
      project.evaluations = [];
    }
    project.evaluations.push(evaluation);

    // Update project status and final scores
    project.status = 'evaluated';
    project.finalScore = totalScore;
    project.finalGrade = grade;

    res.json({
      success: true,
      message: 'Evaluation submitted successfully',
      evaluation,
      project
    });
  } catch (error) {
    console.error('Evaluation error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ===== ADMIN ROUTES =====

// Get all users
app.get('/api/admin/users', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized' });
  }

  try {
    const decoded = Buffer.from(token, 'base64').toString();
    const userId = parseInt(decoded.split('_')[1]);
    const user = users.find(u => u._id === userId);

    if (!user || user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // Return users without password
    const safeUsers = users.map(u => ({
      id: u._id,
      name: u.name,
      email: u.email,
      role: u.role,
      department: u.department,
      rollNumber: u.rollNumber,
      phone: u.phone,
      isActive: u.isActive,
      createdAt: u.createdAt
    }));

    res.json({
      success: true,
      count: safeUsers.length,
      users: safeUsers
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Dashboard stats
app.get('/api/admin/dashboard', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized' });
  }

  try {
    const decoded = Buffer.from(token, 'base64').toString();
    const userId = parseInt(decoded.split('_')[1]);
    const user = users.find(u => u._id === userId);

    if (!user || user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const stats = {
      totalUsers: users.length,
      totalStudents: users.filter(u => u.role === 'student').length,
      totalEvaluators: users.filter(u => u.role === 'evaluator').length,
      totalProjects: projects.length,
      pendingProjects: projects.filter(p => p.status === 'pending').length,
      evaluatedProjects: projects.filter(p => p.status === 'evaluated').length,
      totalEvaluations: 0
    };

    res.json({
      success: true,
      statistics: stats,
      recentProjects: projects.slice(-5).reverse()
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Project Portal API is running (In-Memory Mode)',
    timestamp: new Date().toISOString(),
    users: users.length,
    projects: projects.length
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    message: 'Route not found' 
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: 'Something went wrong!' 
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log('========================================');
  console.log('🚀 Server running on port', PORT);
  console.log('📡 API URL: http://localhost:' + PORT);
  console.log('⚡ Mode: In-Memory (No MongoDB required)');
  console.log('📁 Uploads Directory:', uploadsDir);
  console.log('========================================');
  console.log('');
  console.log('✅ Ready to accept requests!');
  console.log('');
  console.log('Test with:');
  console.log(`   curl http://localhost:${PORT}/api/health`);
  console.log('');
  console.log('File uploads accessible at:');
  console.log(`   http://localhost:${PORT}/uploads/<filename>`);
  console.log('');
  console.log('Press Ctrl+C to stop');
  console.log('========================================');
});
