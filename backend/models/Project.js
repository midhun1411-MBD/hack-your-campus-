const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a project title'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please provide a project description'],
    trim: true
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  studentName: {
    type: String,
    required: true
  },
  studentEmail: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['Web Development', 'Mobile App', 'AI/ML', 'Data Science', 'IoT', 'Other'],
    default: 'Other'
  },
  files: [{
    filename: String,
    originalName: String,
    path: String,
    size: Number,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  githubLink: {
    type: String,
    trim: true
  },
  demoLink: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['pending', 'under_review', 'evaluated', 'rejected'],
    default: 'pending'
  },
  submittedAt: {
    type: Date,
    default: Date.now
  },
  deadline: {
    type: Date
  },
  evaluations: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Evaluation'
  }],
  finalGrade: {
    type: String,
    enum: ['A+', 'A', 'B+', 'B', 'C', 'D', 'F', ''],
    default: ''
  },
  finalScore: {
    type: Number,
    min: 0,
    max: 100
  }
}, {
  timestamps: true
});

// Index for faster queries
projectSchema.index({ student: 1, status: 1 });

module.exports = mongoose.model('Project', projectSchema);
