import mongoose from 'mongoose';

/**
 * Skill Schema
 * Represents a learning skill/topic with missions and progression
 * 
 * @schema Skill
 */
const skillSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Skill title is required'],
    trim: true,
    minlength: [3, 'Title must be at least 3 characters'],
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Skill description is required'],
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true,
    lowercase: true
  },
  difficulty: {
    type: String,
    enum: {
      values: ['beginner', 'intermediate', 'advanced'],
      message: '{VALUE} is not a valid difficulty level'
    },
    default: 'beginner'
  },
  prerequisites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Skill'
  }],
  duration: {
    type: Number,
    required: [true, 'Duration is required'],
    min: [1, 'Duration must be at least 1 minute']
  },
  xpReward: {
    type: Number,
    required: [true, 'XP reward is required'],
    min: [0, 'XP reward cannot be negative']
  },
  icon: {
    type: String,
    default: '⚔️'
  },
  color: {
    type: String,
    default: '#3b82f6',
    match: [/^#[0-9A-Fa-f]{6}$/, 'Invalid color hex code']
  },
  missions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Mission'
  }],
  relatedSkills: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Skill'
  }],
  aliases: {
    type: [String],
    default: [],
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
skillSchema.index({ category: 1, difficulty: 1 });
skillSchema.index({ isActive: 1 });
skillSchema.index({ title: 'text', description: 'text' });

// Virtual for mission count
skillSchema.virtual('missionCount').get(function() {
  return this.missions?.length || 0;
});

export default mongoose.model('Skill', skillSchema);
