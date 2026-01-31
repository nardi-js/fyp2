import mongoose from 'mongoose';

/**
 * Monster Schema
 * Represents the enemy in battle-based missions
 */
const monsterSchema = new mongoose.Schema({
  name: { 
    type: String,
    required: true
  },
  type: { 
    type: String,
    default: 'normal'
  },
  health: { 
    type: Number,
    required: true,
    min: [1, 'Health must be at least 1']
  },
  attack: { 
    type: Number,
    required: true,
    min: [0, 'Attack cannot be negative']
  },
  image: { 
    type: String,
    default: ''
  }
}, { _id: false });

/**
 * Mission Content Schema
 * Dynamic content based on mission type
 */
const stageContentSchema = new mongoose.Schema(
  {
    // MCQ fields
    question: { type: String },
    questions: [
      {
        question: { type: String },
        options: [{ type: String }],
        correctAnswer: { type: String },
      },
    ],
    options: [{ type: String }],
    correctAnswer: { type: mongoose.Schema.Types.Mixed },

    // Matching fields
    pairs: [
      {
        left: { type: String },
        right: { type: String },
      },
    ],

    // Writing/Project fields
    prompt: { type: String },
    minWords: { type: Number },

    // Reading fields
    readingMaterial: { type: String },

    // Video fields (YouTube)
    youtubeUrl: { type: String },

    // PDF slide fields
    pdfUrl: { type: String },

    // Coding fields
    starterCode: { type: String },
    solution: { type: String },
    testCases: [{ type: String }],
  },
  { _id: false }
);

const bossStageSchema = new mongoose.Schema(
  {
    title: { type: String },
    type: {
      type: String,
      enum: {
        values: ['mcq', 'writing', 'matching', 'reading', 'coding'],
        message: '{VALUE} is not a valid stage type',
      },
      required: true,
    },
    content: { type: stageContentSchema, required: true },
  },
  { _id: false }
);

const contentSchema = new mongoose.Schema(
  {
    // MCQ fields
    question: { type: String },
    questions: [
      {
        question: { type: String },
        options: [{ type: String }],
        correctAnswer: { type: String },
      },
    ],
    options: [{ type: String }],
    correctAnswer: { type: mongoose.Schema.Types.Mixed },

    // Matching fields
    pairs: [
      {
        left: { type: String },
        right: { type: String },
      },
    ],

    // Writing fields
    prompt: { type: String },
    minWords: { type: Number },

    // Reading fields
    readingMaterial: { type: String },

    // Video fields (YouTube)
    youtubeUrl: { type: String },

    // PDF slide fields
    pdfUrl: { type: String },

    // Coding fields
    starterCode: { type: String },
    solution: { type: String },
    testCases: [{ type: String }],

    // Final boss stages
    stages: { type: [bossStageSchema], default: undefined },
  },
  { _id: false }
);

/**
 * Mission Schema
 * Represents a learning task/challenge within a skill
 * 
 * @schema Mission
 */
const missionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Mission title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Mission description is required'],
    trim: true
  },
  type: {
    type: String,
    enum: {
      values: [
        'mcq',
        'writing',
        'matching',
        'reading',
        'coding',
        'video',
        'pdf',
        'final_boss',
      ],
      message: '{VALUE} is not a valid mission type'
    },
    required: [true, 'Mission type is required']
  },
  skillId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Skill',
    required: [true, 'Skill ID is required']
  },
  order: {
    type: Number,
    required: [true, 'Mission order is required'],
    min: [0, 'Order cannot be negative']
  },
  xpReward: {
    type: Number,
    required: [true, 'XP reward is required'],
    min: [0, 'XP reward cannot be negative']
  },
  content: {
    type: contentSchema,
    required: [true, 'Mission content is required']
  },
  monster: {
    type: monsterSchema
  },
  difficulty: {
    type: String,
    enum: {
      values: ['easy', 'medium', 'hard', 'advanced'],
      message: '{VALUE} is not a valid difficulty level'
    },
    default: 'medium'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
missionSchema.index({ skillId: 1, order: 1 });
missionSchema.index({ type: 1 });
missionSchema.index({ difficulty: 1 });
missionSchema.index({ skillId: 1, type: 1 });

export default mongoose.model('Mission', missionSchema);
