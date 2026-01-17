import mongoose from 'mongoose';

/**
 * Job Recommendation Cache Schema
 * Stores cached job recommendations for deterministic lookup.
 */
const jobRecommendationCacheSchema = new mongoose.Schema(
  {
    cacheKey: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    payload: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 },
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model(
  'JobRecommendationCache',
  jobRecommendationCacheSchema
);
