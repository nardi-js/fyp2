import mongoose from 'mongoose';

/**
 * UserMission Schema
 * Tracks user progress and attempts on missions
 * 
 * @schema UserMission
 */
const userMissionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  missionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Mission',
    required: [true, 'Mission ID is required']
  },
  status: {
    type: String,
    enum: {
      values: ['locked', 'available', 'in_progress', 'completed', 'failed'],
      message: '{VALUE} is not a valid status'
    },
    default: 'locked'
  },
  attempts: {
    type: Number,
    default: 0,
    min: [0, 'Attempts cannot be negative']
  },
  userAnswer: mongoose.Schema.Types.Mixed,
  score: {
    type: Number,
    default: 0,
    min: [0, 'Score cannot be negative'],
    max: [100, 'Score cannot exceed 100']
  },
  completedAt: Date,
  monsterDefeated: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound index - one user mission record per user per mission
userMissionSchema.index({ userId: 1, missionId: 1 }, { unique: true });

// Query indexes
userMissionSchema.index({ userId: 1, status: 1 });
userMissionSchema.index({ userId: 1, completedAt: -1 });
userMissionSchema.index({ missionId: 1 });

export default mongoose.model('UserMission', userMissionSchema);
