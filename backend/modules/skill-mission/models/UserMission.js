import mongoose from 'mongoose';

const userMissionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  missionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Mission',
    required: true
  },
  status: {
    type: String,
    enum: ['locked', 'available', 'in_progress', 'completed', 'failed'],
    default: 'locked'
  },
  attempts: {
    type: Number,
    default: 0
  },
  userAnswer: mongoose.Schema.Types.Mixed,
  score: {
    type: Number,
    default: 0
  },
  completedAt: Date,
  monsterDefeated: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

userMissionSchema.index({ userId: 1, missionId: 1 }, { unique: true });

export default mongoose.model('UserMission', userMissionSchema);
