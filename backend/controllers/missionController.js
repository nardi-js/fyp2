import Mission from '../models/Mission.js';
import UserMission from '../models/UserMission.js';
import User from '../models/User.js';
import Skill from '../models/Skill.js';
import Achievement from '../models/Achievement.js';

// Helper function to check and award achievements
const checkAndAwardAchievements = async (user) => {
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
        // For special achievements like "Skill Starter"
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

export const getMissionsBySkill = async (req, res) => {
  try {
    const missions = await Mission.find({ skillId: req.params.skillId }).sort('order');
    
    const userMissions = await UserMission.find({
      userId: req.userId,
      missionId: { $in: missions.map(m => m._id) }
    });

    const userMissionMap = {};
    userMissions.forEach(um => {
      userMissionMap[um.missionId.toString()] = um;
    });

    const missionsWithStatus = missions.map(mission => {
      const userMission = userMissionMap[mission._id.toString()];
      return {
        ...mission.toObject(),
        status: userMission?.status || 'locked',
        attempts: userMission?.attempts || 0,
        score: userMission?.score || 0,
        monsterDefeated: userMission?.monsterDefeated || false
      };
    });

    res.json({ missions: missionsWithStatus });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getMissionById = async (req, res) => {
  try {
    const mission = await Mission.findById(req.params.id);
    if (!mission) {
      return res.status(404).json({ message: 'Mission not found' });
    }

    const userMission = await UserMission.findOne({
      userId: req.userId,
      missionId: mission._id
    });

    res.json({
      mission: {
        ...mission.toObject(),
        status: userMission?.status || 'locked',
        attempts: userMission?.attempts || 0,
        score: userMission?.score || 0
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const startMission = async (req, res) => {
  try {
    const userMission = await UserMission.findOne({
      userId: req.userId,
      missionId: req.params.id
    });

    if (!userMission) {
      return res.status(404).json({ message: 'Mission not found' });
    }

    if (userMission.status === 'locked') {
      return res.status(400).json({ message: 'Mission is locked' });
    }

    userMission.status = 'in_progress';
    await userMission.save();

    res.json({ message: 'Mission started', userMission });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const submitMission = async (req, res) => {
  try {
    const { answer, success, score: providedScore } = req.body;
    const mission = await Mission.findById(req.params.id);
    
    if (!mission) {
      return res.status(404).json({ message: 'Mission not found' });
    }

    const userMission = await UserMission.findOne({
      userId: req.userId,
      missionId: mission._id
    });

    if (!userMission) {
      return res.status(404).json({ message: 'User mission not found' });
    }

    userMission.attempts += 1;
    userMission.userAnswer = answer;

    let isCorrect = false;
    let score = 0;

    // Handle different mission types
    if (mission.type === 'reading' || mission.type === 'coding') {
      // Reading and coding missions are auto-success
      isCorrect = success !== false;
      score = 100;
    } else if (mission.type === 'mcq') {
      // Use provided score from frontend (calculated from correct answers)
      if (providedScore !== undefined) {
        score = providedScore;
        isCorrect = score >= 70; // 70% threshold
      } else {
        // Fallback for old single-question format
        isCorrect = answer === mission.content.correctAnswer;
        score = isCorrect ? 100 : 0;
      }
    } else if (mission.type === 'matching') {
      // Use provided score from frontend if available
      if (providedScore !== undefined) {
        score = providedScore;
        isCorrect = score >= 70; // 70% threshold
      } else {
        // Fallback calculation
        const correctPairs = mission.content.pairs;
        let correctMatches = 0;
        
        Object.keys(answer).forEach(key => {
          const correctPair = correctPairs.find(p => p.left === key);
          if (correctPair && correctPair.right === answer[key]) {
            correctMatches++;
          }
        });
        
        score = (correctMatches / correctPairs.length) * 100;
        isCorrect = score >= 70;
      }
    } else if (mission.type === 'writing') {
      const wordCount = answer.trim().split(/\s+/).length;
      const minWords = mission.content.minWords || 50;
      isCorrect = wordCount >= minWords;
      score = isCorrect ? 100 : (wordCount / minWords) * 100;
    }

    userMission.score = score;

    if (isCorrect) {
      userMission.status = 'completed';
      userMission.completedAt = new Date();
      userMission.monsterDefeated = true;

      const user = await User.findById(req.userId);
      user.addXP(mission.xpReward);
      
      // Track mission completion
      user.completedMissionsCount = (user.completedMissionsCount || 0) + 1;
      
      // Track perfect scores
      if (score === 100) {
        user.perfectMissionsCount = (user.perfectMissionsCount || 0) + 1;
      }
      
      await user.save();

      // Check and award achievements
      const newAchievements = await checkAndAwardAchievements(user);

      const allMissions = await Mission.find({ skillId: mission.skillId }).sort('order');
      const currentIndex = allMissions.findIndex(m => m._id.toString() === mission._id.toString());
      
      if (currentIndex < allMissions.length - 1) {
        const nextMission = allMissions[currentIndex + 1];
        await UserMission.findOneAndUpdate(
          { userId: req.userId, missionId: nextMission._id },
          { status: 'available' },
          { upsert: true }
        );
      } else {
        const skill = await Skill.findById(mission.skillId);
        const userSkillMissions = await UserMission.find({
          userId: req.userId,
          missionId: { $in: allMissions.map(m => m._id) }
        });

        const allCompleted = userSkillMissions.every(um => um.status === 'completed');
        
        if (allCompleted) {
          user.completedSkills.push({
            skillId: skill._id,
            completedAt: new Date()
          });
          user.activeSkills = user.activeSkills.filter(s => s.toString() !== skill._id.toString());
          user.addXP(skill.xpReward);
          await user.save();
          
          // Check achievements again after skill completion
          await checkAndAwardAchievements(user);
        }
      }

      await userMission.save();

      res.json({
        success: true,
        message: 'Mission completed!',
        xpEarned: mission.xpReward,
        score,
        userMission,
        newAchievements: newAchievements.length > 0 ? newAchievements : undefined
      });
    } else {
      userMission.status = 'failed';
      await userMission.save();

      res.json({
        success: false,
        message: 'Mission failed. Try again!',
        score,
        userMission
      });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const retryMission = async (req, res) => {
  try {
    const userMission = await UserMission.findOne({
      userId: req.userId,
      missionId: req.params.id
    });

    if (!userMission) {
      return res.status(404).json({ message: 'Mission not found' });
    }

    userMission.status = 'available';
    userMission.userAnswer = null;
    await userMission.save();

    res.json({ message: 'Mission reset for retry', userMission });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
