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
  // Aliases/keywords for better job matching
  aliases: {
    type: [String],
    default: [],
  },
  searchTerms: {
    type: [String],
    default: [],
  },
  sources: {
    type: [String],
    default: [],
  },
  seedKey: {
    type: String,
    index: true,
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
  isActive: {
    type: Boolean,
    default: true
  },
  embedding: {
    type: [Number],
    default: []
  },
  embedding_model: {
    type: String
  },
  embedding_updatedAt: {
    type: Date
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

// Derive keyword fields on documents to avoid default functions in upserts.
skillSchema.pre('validate', function deriveKeywords(next) {
  const title = (this.title || '').toLowerCase();
  if (!title) return next();

  const stopWords = new Set([
    'the', 'a', 'an', 'and', 'or', 'of', 'to', 'in', 'for', 'with', 'on', 'at',
    'from', 'by', 'about', 'as', 'into', 'like', 'through', 'after', 'over',
    'between', 'out', 'against', 'during', 'without', 'before', 'under',
    'around', 'among', 'fundamentals', 'essentials', 'basics', 'advanced',
    'intermediate', 'beginner', 'programming', 'development',
  ]);

  if (!Array.isArray(this.aliases) || this.aliases.length === 0) {
    const words = title.split(/[\s&-]+/);
    const aliases = words.filter((word) => word.length > 2 && !stopWords.has(word));
    this.aliases = Array.from(new Set(aliases));
  }

  if (!Array.isArray(this.searchTerms) || this.searchTerms.length === 0) {
    const terms = new Set([title]);
    title.split(/\s+/).forEach((word) => {
      if (!stopWords.has(word)) terms.add(word);
    });
    this.searchTerms = Array.from(terms);
  }

  next();
});

// Virtual for mission count
skillSchema.virtual('missionCount').get(function() {
  return this.missions?.length || 0;
});

export default mongoose.model('Skill', skillSchema);
