import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  username: {
    type: String,
    required: true
  },
  level: {
    type: Number,
    default: 1
  },
  xp: {
    type: Number,
    default: 0
  },
  totalXP: {
    type: Number,
    default: 0
  },
  darah: {
    type: Number,
    default: 100
  },
  maxDarah: {
    type: Number,
    default: 100
  },
  streak: {
    type: Number,
    default: 0
  },
  lastLoginDate: {
    type: Date,
    default: Date.now
  },
  interests: [{
    skill: {
      type: String,
      required: true
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: 3
    }
  }],
  achievements: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Achievement'
  }],
  completedMissionsCount: {
    type: Number,
    default: 0
  },
  perfectMissionsCount: {
    type: Number,
    default: 0
  },
  activeSkills: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Skill'
  }],
  completedSkills: [{
    skillId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill'
    },
    completedAt: {
      type: Date,
      default: Date.now
    }
  }],
  profileImage: {
    type: String,
    default: ''
  },
  bio: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.addXP = function(amount) {
  this.xp += amount;
  this.totalXP += amount;
  
  const xpForNextLevel = this.level * 100;
  if (this.xp >= xpForNextLevel) {
    this.level += 1;
    this.xp -= xpForNextLevel;
    this.maxDarah += 10;
    this.darah = this.maxDarah;
  }
};

export default mongoose.model('User', userSchema);
