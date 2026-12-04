 
import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true
    },

    answer: {
      type: String,
      default: ''
    },

    durationSeconds: {
      type: Number,
      default: 0
    },

    evaluation: {
      score: {
        type: Number,
        default: 0
      },
      relevance: {
        type: Number,
        default: 0
      },
      clarity: {
        type: Number,
        default: 0
      },
      depth: {
        type: Number,
        default: 0
      },
      strengths: [String],
      improvements: [String],
      feedback: {
        type: String,
        default: ''
      }
    }
  },
  { _id: false }
);

const interviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },

    role: {
      type: String,
      required: true
    },

    level: {
      type: String,
      enum: ['Entry', 'Intermediate', 'Advanced'],
      default: 'Entry'
    },

    // User-selected question count
    questionLimit: {
      type: Number,
      required: true,
      enum: [3, 5, 10],
      default: 5
    },

    // User-selected interview duration
    timeLimitMinutes: {
      type: Number,
      required: true,
      enum: [5, 10, 15, 30],
      default: 10
    },

    status: {
      type: String,
      enum: ['in-progress', 'completed'],
      default: 'in-progress'
    },

    answers: [answerSchema],

    overallScore: {
      type: Number,
      default: 0
    },

    summary: {
      type: String,
      default: ''
    },

    recommendations: [String],

    startedAt: {
      type: Date,
      default: Date.now
    },

    completedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model('Interview', interviewSchema);
