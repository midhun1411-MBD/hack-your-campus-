const mongoose = require('mongoose');

const evaluationSchema = new mongoose.Schema({
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  evaluator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  evaluatorName: {
    type: String,
    required: true
  },
  criteria: {
    innovation: {
      type: Number,
      min: 0,
      max: 20,
      default: 0
    },
    implementation: {
      type: Number,
      min: 0,
      max: 25,
      default: 0
    },
    functionality: {
      type: Number,
      min: 0,
      max: 25,
      default: 0
    },
    documentation: {
      type: Number,
      min: 0,
      max: 15,
      default: 0
    },
    presentation: {
      type: Number,
      min: 0,
      max: 15,
      default: 0
    }
  },
  totalScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  grade: {
    type: String,
    enum: ['A+', 'A', 'B+', 'B', 'C', 'D', 'F', ''],
    default: ''
  },
  feedback: {
    type: String,
    trim: true
  },
  strengths: {
    type: String,
    trim: true
  },
  improvements: {
    type: String,
    trim: true
  },
  evaluatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Calculate total score before saving
evaluationSchema.pre('save', function(next) {
  const { innovation, implementation, functionality, documentation, presentation } = this.criteria;
  this.totalScore = innovation + implementation + functionality + documentation + presentation;
  
  // Assign grade based on total score
  if (this.totalScore >= 90) this.grade = 'A+';
  else if (this.totalScore >= 85) this.grade = 'A';
  else if (this.totalScore >= 80) this.grade = 'B+';
  else if (this.totalScore >= 70) this.grade = 'B';
  else if (this.totalScore >= 60) this.grade = 'C';
  else if (this.totalScore >= 50) this.grade = 'D';
  else this.grade = 'F';
  
  next();
});

module.exports = mongoose.model('Evaluation', evaluationSchema);
