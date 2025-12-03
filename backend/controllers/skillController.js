import Skill from '../models/Skill.js';
import User from '../models/User.js';
import Mission from '../models/Mission.js';
import UserMission from '../models/UserMission.js';
import Achievement from '../models/Achievement.js';

// Helper function to check and award achievements
const checkAndAwardAchievements = async (user) => {
  const allAchievements = await Achievement.find();
  const newAchievements = [];

  for (const achievement of allAchievements) {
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

export const getAllSkills = async (req, res) => {
  try {
    const { search, category } = req.query;
    let query = { isActive: true };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (category) {
      query.category = category;
    }

    const skills = await Skill.find(query)
      .populate('prerequisites')
      .populate('relatedSkills');

    const user = await User.findById(req.userId);
    
    const skillsWithProgress = await Promise.all(skills.map(async (skill) => {
      const missions = await Mission.find({ skillId: skill._id });
      const userMissions = await UserMission.find({
        userId: req.userId,
        missionId: { $in: missions.map(m => m._id) }
      });

      const completedMissions = userMissions.filter(um => um.status === 'completed').length;
      const progress = missions.length > 0 ? (completedMissions / missions.length) * 100 : 0;

      const isActive = user.activeSkills.some(s => s.toString() === skill._id.toString());
      const isCompleted = user.completedSkills.some(s => s.skillId.toString() === skill._id.toString());

      return {
        ...skill.toObject(),
        progress,
        isActive,
        isCompleted,
        totalMissions: missions.length
      };
    }));

    res.json({ skills: skillsWithProgress });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getRecommendedSkills = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    
    const interestSkills = user.interests.map(i => i.skill);
    
    const skills = await Skill.find({
      isActive: true,
      $or: [
        { category: { $in: interestSkills } },
        { title: { $in: interestSkills.map(s => new RegExp(s, 'i')) } }
      ]
    }).limit(6);

    res.json({ skills });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getSkillById = async (req, res) => {
  try {
    const skill = await Skill.findById(req.params.id)
      .populate('prerequisites')
      .populate('relatedSkills')
      .populate('missions');

    if (!skill) {
      return res.status(404).json({ message: 'Skill not found' });
    }

    const user = await User.findById(req.userId);
    const isActive = user.activeSkills.some(s => s.toString() === skill._id.toString());
    const isCompleted = user.completedSkills.some(s => s.skillId.toString() === skill._id.toString());

    const userMissions = await UserMission.find({
      userId: req.userId,
      missionId: { $in: skill.missions.map(m => m._id) }
    });

    const completedMissions = userMissions.filter(um => um.status === 'completed').length;
    const progress = skill.missions.length > 0 ? (completedMissions / skill.missions.length) * 100 : 0;

    res.json({
      skill: {
        ...skill.toObject(),
        isActive,
        isCompleted,
        progress
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const takeSkill = async (req, res) => {
  try {
    const skill = await Skill.findById(req.params.id);
    if (!skill) {
      return res.status(404).json({ message: 'Skill not found' });
    }

    const user = await User.findById(req.userId);

    if (user.activeSkills.includes(skill._id)) {
      return res.status(400).json({ message: 'Skill already active' });
    }

    user.activeSkills.push(skill._id);
    await user.save();

    // Check for "Skill Starter" achievement
    const newAchievements = await checkAndAwardAchievements(user);

    const missions = await Mission.find({ skillId: skill._id }).sort('order');
    
    for (let i = 0; i < missions.length; i++) {
      const existingUserMission = await UserMission.findOne({
        userId: req.userId,
        missionId: missions[i]._id
      });

      if (!existingUserMission) {
        await UserMission.create({
          userId: req.userId,
          missionId: missions[i]._id,
          status: i === 0 ? 'available' : 'locked'
        });
      }
    }

    res.json({
      message: 'Skill activated successfully',
      skill,
      newAchievements: newAchievements.length > 0 ? newAchievements : undefined
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
