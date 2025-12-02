import express from 'express';
import axios from 'axios';
import { authenticate } from '../middleware/auth.js';
import User from '../models/User.js';
import Skill from '../models/Skill.js';
import Mission from '../models/Mission.js';

const router = express.Router();

router.get('/recommendations', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .populate('completedSkills.skillId')
      .populate('activeSkills');

    const userSkills = [
      ...user.completedSkills.map(cs => cs.skillId.title),
      ...user.activeSkills.map(s => s.title)
    ];

    const mockJobs = [
      {
        id: '1',
        title: 'Junior Frontend Developer',
        company: 'Tech Startup Inc',
        location: 'Remote',
        type: 'Full-time',
        level: 'Junior',
        description: 'We are looking for a passionate junior frontend developer to join our team.',
        requiredSkills: ['React', 'JavaScript', 'HTML', 'CSS', 'Git'],
        salary: '$50,000 - $70,000',
        applyLink: 'https://example.com/apply/1',
        postedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      },
      {
        id: '2',
        title: 'Backend Developer Intern',
        company: 'Software Solutions Ltd',
        location: 'New York, NY',
        type: 'Internship',
        level: 'Intern',
        description: 'Join our backend team and learn from experienced developers.',
        requiredSkills: ['Node.js', 'Express', 'MongoDB', 'REST API'],
        salary: '$20/hour',
        applyLink: 'https://example.com/apply/2',
        postedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
      },
      {
        id: '3',
        title: 'Full Stack Developer',
        company: 'Digital Agency Co',
        location: 'San Francisco, CA',
        type: 'Full-time',
        level: 'Entry Level',
        description: 'Looking for a full stack developer to work on exciting projects.',
        requiredSkills: ['React', 'Node.js', 'MongoDB', 'JavaScript', 'TypeScript'],
        salary: '$60,000 - $80,000',
        applyLink: 'https://example.com/apply/3',
        postedDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
      },
      {
        id: '4',
        title: 'Python Developer',
        company: 'Data Analytics Corp',
        location: 'Remote',
        type: 'Full-time',
        level: 'Junior',
        description: 'Work with data pipelines and backend services using Python.',
        requiredSkills: ['Python', 'Django', 'PostgreSQL', 'Docker'],
        salary: '$55,000 - $75,000',
        applyLink: 'https://example.com/apply/4',
        postedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
      },
      {
        id: '5',
        title: 'UI/UX Developer',
        company: 'Creative Studio',
        location: 'Los Angeles, CA',
        type: 'Contract',
        level: 'Entry Level',
        description: 'Create beautiful and intuitive user interfaces.',
        requiredSkills: ['HTML', 'CSS', 'JavaScript', 'Figma', 'React'],
        salary: '$45,000 - $65,000',
        applyLink: 'https://example.com/apply/5',
        postedDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000)
      }
    ];

    const jobsWithScore = mockJobs.map(job => {
      const matchingSkills = job.requiredSkills.filter(skill =>
        userSkills.some(userSkill => 
          userSkill.toLowerCase().includes(skill.toLowerCase()) ||
          skill.toLowerCase().includes(userSkill.toLowerCase())
        )
      );

      const completedSkillsMatch = matchingSkills.filter(skill =>
        user.completedSkills.some(cs => 
          cs.skillId.title.toLowerCase().includes(skill.toLowerCase())
        )
      ).length;

      const relevanceScore = 
        (matchingSkills.length / job.requiredSkills.length) * 70 +
        (completedSkillsMatch / job.requiredSkills.length) * 30;

      const missingSkills = job.requiredSkills.filter(skill =>
        !matchingSkills.includes(skill)
      );

      return {
        ...job,
        matchingSkills,
        missingSkills,
        relevanceScore: Math.round(relevanceScore),
        matchPercentage: Math.round((matchingSkills.length / job.requiredSkills.length) * 100)
      };
    });

    jobsWithScore.sort((a, b) => b.relevanceScore - a.relevanceScore);

    res.json({ jobs: jobsWithScore });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const mockJobs = {
      '1': {
        id: '1',
        title: 'Junior Frontend Developer',
        company: 'Tech Startup Inc',
        location: 'Remote',
        type: 'Full-time',
        level: 'Junior',
        fullDescription: `We are looking for a passionate junior frontend developer to join our growing team. 

Responsibilities:
- Build responsive web applications using React
- Collaborate with designers and backend developers
- Write clean, maintainable code
- Participate in code reviews

Requirements:
- 1+ years of experience with React
- Strong understanding of JavaScript, HTML, and CSS
- Experience with Git version control
- Good communication skills

Benefits:
- Competitive salary
- Remote work flexibility
- Health insurance
- Professional development budget`,
        requiredSkills: ['React', 'JavaScript', 'HTML', 'CSS', 'Git'],
        niceToHave: ['TypeScript', 'Redux', 'Testing'],
        salary: '$50,000 - $70,000',
        applyLink: 'https://example.com/apply/1',
        postedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      }
    };

    const job = mockJobs[req.params.id];
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    const user = await User.findById(req.userId)
      .populate('completedSkills.skillId')
      .populate('activeSkills');

    const userSkills = [
      ...user.completedSkills.map(cs => cs.skillId.title),
      ...user.activeSkills.map(s => s.title)
    ];

    const matchingSkills = job.requiredSkills.filter(skill =>
      userSkills.some(userSkill => 
        userSkill.toLowerCase().includes(skill.toLowerCase())
      )
    );

    const missingSkills = job.requiredSkills.filter(skill =>
      !matchingSkills.includes(skill)
    );

    const availableSkills = await Skill.find({
      title: { $in: missingSkills.map(s => new RegExp(s, 'i')) }
    });

    res.json({
      job,
      matchingSkills,
      missingSkills,
      suggestedSkills: availableSkills
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/:id/roadmap', authenticate, async (req, res) => {
  try {
    const { missingSkills } = req.body;

    const skills = await Skill.find({
      $or: missingSkills.map(skill => ({
        title: { $regex: skill, $options: 'i' }
      }))
    }).populate('missions');

    const roadmap = skills.map(skill => ({
      skill: skill.title,
      description: skill.description,
      duration: skill.duration,
      xpReward: skill.xpReward,
      missions: skill.missions.length,
      difficulty: skill.difficulty
    }));

    res.json({ roadmap });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;
