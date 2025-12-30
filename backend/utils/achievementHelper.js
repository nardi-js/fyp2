import Achievement from '../modules/user-personalization/models/Achievement.js';

/**
 * Achievement Helper
 * Shared utility for checking and awarding achievements
 */

export const checkAndAwardAchievements = async (user) => {
  const allAchievements = await Achievement.find();
  const newAchievements = [];

  for (const achievement of allAchievements) {
    // Skip if user already has this achievement
    if (user.achievements.some(a => a.toString() === achievement._id.toString())) {
      continue;
    }

    let shouldAward = false;

    switch (achievement.type) {
      case 'mission_count':
        shouldAward = user.completedMissionsCount >= achievement.requirement;
        break;
      case 'skill_completion':
        shouldAward = user.completedSkills.length >= achievement.requirement;
        break;
      case 'xp_milestone':
        shouldAward = user.totalXP >= achievement.requirement;
        break;
      case 'streak':
        shouldAward = user.streak >= achievement.requirement;
        break;
      case 'level':
        shouldAward = user.level >= achievement.requirement;
        break;
      case 'perfect_score':
        shouldAward = user.perfectMissionsCount >= achievement.requirement;
        break;
      case 'special':
        shouldAward = user.activeSkills.length >= achievement.requirement;
        break;
    }

    if (shouldAward) {
      user.achievements.push(achievement._id);
      user.addXP(achievement.xpReward);
      newAchievements.push(achievement);
    }
  }

  if (newAchievements.length > 0) {
    await user.save();
  }

  return newAchievements;
};

export default checkAndAwardAchievements;
