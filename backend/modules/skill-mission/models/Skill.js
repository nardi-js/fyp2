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
  // Manual tags curated by admins for job matching
  tags: {
    type: [String],
    default: [],
    index: true,
  },
  searchTerms: {
    type: [String],
    default: [],
  },
  // Persisted matching keywords (auto-derived + manual tags)
  keywords: {
    type: [String],
    default: [],
    index: true,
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

const MATCH_STOPWORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'of', 'to', 'in', 'for', 'with', 'on', 'at',
  'from', 'by', 'about', 'as', 'into', 'like', 'through', 'after', 'over',
  'between', 'out', 'against', 'during', 'without', 'before', 'under',
  'around', 'among', 'fundamentals', 'essentials', 'basics', 'advanced',
  'intermediate', 'beginner', 'programming', 'development', 'course', 'courses',
  'skill', 'skills', 'learn', 'learning', 'introduction', 'intro', 'complete',
  'guide', 'guided',
]);

const GENERIC_TERMS = new Set([
  'project', 'projects', 'management', 'manager', 'development', 'developer',
  'engineering', 'engineer', 'strategy', 'strategic', 'system', 'systems',
  'analysis', 'analyst', 'product', 'business', 'technology', 'tech',
  'basics', 'fundamentals', 'advanced', 'intermediate', 'beginner', 'bootcamp',
]);

const normalizeToken = (value) =>
  (value || '')
    .toString()
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const isGenericStandaloneTerm = (term) => {
  const normalized = normalizeToken(term);
  if (!normalized) return true;
  if (normalized.includes(' ')) return false;
  return GENERIC_TERMS.has(normalized);
};

const normalizeList = (items = []) => {
  const list = Array.isArray(items) ? items : [];
  const seen = new Set();
  const result = [];

  list.forEach((item) => {
    const normalized = normalizeToken(item);
    if (!normalized) return;
    if (isGenericStandaloneTerm(normalized)) return;
    if (seen.has(normalized)) return;
    seen.add(normalized);
    result.push(normalized);
  });

  return result;
};

const tokenize = (text) => {
  const normalized = normalizeToken(text);
  if (!normalized) return [];
  return normalized.split(/[\s-]+/).filter(Boolean);
};

const deriveKeywords = (skillLike) => {
  const title = normalizeToken(skillLike?.title);
  const category = normalizeToken(skillLike?.category);
  const description = normalizeToken(skillLike?.description);

  const tokens = new Set();

  const addTerm = (term) => {
    const normalized = normalizeToken(term);
    if (!normalized) return;
    if (isGenericStandaloneTerm(normalized)) return;
    tokens.add(normalized);
  };

  const addTokenized = (text) => {
    tokenize(text).forEach((token) => {
      if (token.length <= 2) return;
      if (MATCH_STOPWORDS.has(token)) return;
      if (isGenericStandaloneTerm(token)) return;
      tokens.add(token);
    });
  };

  addTerm(title);
  addTerm(category);
  addTokenized(title);
  addTokenized(category);
  addTokenized(description);

  const aliases = normalizeList(skillLike?.aliases);
  const searchTerms = normalizeList(skillLike?.searchTerms);
  const tags = normalizeList(skillLike?.tags);
  const existingKeywords = normalizeList(skillLike?.keywords);

  [...aliases, ...searchTerms, ...tags, ...existingKeywords].forEach(addTerm);

  return Array.from(tokens);
};

// Derive keyword fields on documents to avoid default functions in upserts.
skillSchema.pre('validate', function deriveKeywordsMiddleware(next) {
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

  // Always normalize tags; they are treated as manual inputs.
  this.tags = normalizeList(this.tags);

  // Ensure every skill persists a non-empty keyword list for matching.
  const derivedKeywords = deriveKeywords(this);
  this.keywords = normalizeList(derivedKeywords);

  next();
});

// Ensure keyword derivation also runs on findOneAndUpdate / findByIdAndUpdate.
skillSchema.pre('findOneAndUpdate', async function deriveKeywordsOnUpdate(next) {
  const update = this.getUpdate() || {};
  const $set = update.$set || {};
  const directUpdates = { ...update };
  delete directUpdates.$set;

  const hasManualKeywords =
    Array.isArray($set.keywords) ||
    Array.isArray(directUpdates.keywords);

  const hasManualTags =
    Array.isArray($set.tags) ||
    Array.isArray(directUpdates.tags);

  // Fetch the current document so we can derive keywords deterministically.
  const current = await this.model.findOne(this.getQuery()).lean();
  if (!current) return next();

  const merged = {
    ...current,
    ...directUpdates,
    ...$set,
  };

  // Normalize tags and keywords even if they are manually provided.
  const normalizedTags = normalizeList(
    hasManualTags ? (Array.isArray($set.tags) ? $set.tags : directUpdates.tags) : merged.tags
  );
  const derivedKeywords = deriveKeywords({
    ...merged,
    tags: normalizedTags,
  });
  const normalizedKeywords = normalizeList(
    hasManualKeywords
      ? (Array.isArray($set.keywords) ? $set.keywords : directUpdates.keywords)
      : derivedKeywords
  );

  const nextUpdate = { ...update, $set: { ...$set } };
  nextUpdate.$set.tags = normalizedTags;
  nextUpdate.$set.keywords = normalizedKeywords;

  // Remove direct assignments to avoid conflicts with $set.
  delete nextUpdate.tags;
  delete nextUpdate.keywords;

  this.setUpdate(nextUpdate);
  next();
});

// Virtual for mission count
skillSchema.virtual('missionCount').get(function() {
  return this.missions?.length || 0;
});

export default mongoose.model('Skill', skillSchema);
