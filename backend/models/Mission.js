import mongoose from 'mongoose';

const monsterSchema = new mongoose.Schema({
  name: { type: String },
  type: { type: String },
  health: { type: Number },
  attack: { type: Number },
  image: { type: String }
}, { _id: false });

const contentSchema = new mongoose.Schema({
  question: { type: String },
  questions: [{
    question: { type: String },
    options: [{ type: String }],
    correctAnswer: { type: String }
  }],
  options: [{ type: String }],
  correctAnswer: { type: mongoose.Schema.Types.Mixed },
  pairs: [{
    left: { type: String },
    right: { type: String }
  }],
  prompt: { type: String },
  minWords: { type: Number },
  readingMaterial: { type: String },
  starterCode: { type: String },
  solution: { type: String },
  testCases: [{ type: String }]
}, { _id: false });

const missionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['mcq', 'writing', 'matching', 'project', 'reading', 'coding'],
    required: true
  },
  skillId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Skill',
    required: true
  },
  order: {
    type: Number,
    required: true
  },
  xpReward: {
    type: Number,
    required: true
  },
  content: {
    type: contentSchema
  },
  monster: {
    type: monsterSchema
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard', 'advanced'],
    default: 'medium'
  }
}, {
  timestamps: true
});

export default mongoose.model('Mission', missionSchema);
