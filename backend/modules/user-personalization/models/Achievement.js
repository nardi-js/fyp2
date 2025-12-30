import mongoose from 'mongoose';

const achievementSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  icon: {
    type: String,
    default: '🏆'
  },
  type: {
    type: String,
    enum: ['skill_completion', 'streak', 'xp_milestone', 'mission_count', 'level', 'perfect_score', 'special'],
    required: true
  },
  requirement: {
    type: Number,
    required: true
  },
  xpReward: {
    type: Number,
    default: 0
  },
  color: {
    type: String,
    default: 'from-purple-500 to-pink-600'
  },
  category: {
    type: String,
    enum: ['bronze', 'silver', 'gold', 'platinum', 'diamond'],
    default: 'bronze'
  }
}, {
  timestamps: true
});

export default mongoose.model('Achievement', achievementSchema);
