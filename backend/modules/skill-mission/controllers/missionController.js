import * as missionService from '../services/missionService.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { successResponse, errorResponse, notFoundResponse } from '../../../utils/responseHelper.js';
import checkAndAwardAchievements from '../../../utils/achievementHelper.js';
import Mission from '../models/Mission.js';
import UserMission from '../models/UserMission.js';
import User from '../../user-personalization/models/User.js';
import Skill from '../models/Skill.js';
import { mergeProfileKeywords } from '../utils/profileKeywords.js';
import ivm from 'isolated-vm';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';

/**
 * Mission Controller
 * Handles HTTP requests for mission operations
 * 
 * @module missionController
 */

const DEFAULT_RUN_TIMEOUT_MS = 2000;

const normalizeOutput = (value) =>
  String(value ?? '')
    .replace(/\r\n/g, '\n')
    .trim();

const parseTestCase = (testCase) => {
  const text = String(testCase ?? '').trim();
  if (!text) {
    return { input: '', expected: '', raw: text };
  }

  const match = text.match(/^(.*?)(?:=>|->|\|)(.*)$/);
  if (match) {
    return {
      input: match[1].trim(),
      expected: match[2].trim(),
      raw: text,
    };
  }

  return { input: text, expected: '', raw: text };
};

const runJavaScript = async (code, input, timeoutMs = DEFAULT_RUN_TIMEOUT_MS) => {
  const isolate = new ivm.Isolate({ memoryLimit: 64 });
  try {
    const context = await isolate.createContext();
    const jail = context.global;
    await jail.set('global', jail.derefInto());

    const outputLines = [];
    const logRef = new ivm.Reference((...args) => {
      const line = args.map((arg) => String(arg)).join(' ');
      outputLines.push(line);
    });

    await jail.set('log', logRef);
    await jail.set('input', String(input ?? ''));

    await context.eval(
      `
        const __lines = input.split(/\\r?\\n/);
        let __idx = 0;
        globalThis.readLine = () => (__idx < __lines.length ? __lines[__idx++] : "");
        globalThis.console = {
          log: (...args) => log.applySync(undefined, args, { arguments: { copy: true } })
        };
      `,
      { timeout: timeoutMs }
    );

    await context.eval(code, { timeout: timeoutMs });

    return normalizeOutput(outputLines.join('\n'));
  } finally {
    isolate.dispose();
  }
};

const runPython = async (code, input, timeoutMs = DEFAULT_RUN_TIMEOUT_MS) => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'skillquest-'));
  const filePath = path.join(tempDir, 'solution.py');
  await fs.writeFile(filePath, code, 'utf8');

  return await new Promise((resolve, reject) => {
    const child = spawn('python3', [filePath], {
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';
    const timeout = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error('Execution timed out'));
    }, timeoutMs);

    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });

    child.on('error', (err) => {
      clearTimeout(timeout);
      reject(err);
    });

    child.on('close', async () => {
      clearTimeout(timeout);
      await fs.rm(tempDir, { recursive: true, force: true });
      if (stderr) {
        reject(new Error(stderr.trim()));
        return;
      }
      resolve(normalizeOutput(stdout));
    });

    child.stdin.write(String(input ?? ''));
    child.stdin.end();
  });
};

export const getMissionsBySkill = asyncHandler(async (req, res) => {
  const missions = await Mission.find({ skillId: req.params.skillId }).sort('order');
  
  const userMissions = await UserMission.find({
    userId: req.userId,
    missionId: { $in: missions.map(m => m._id) }
  });

  // Auto-check if skill should be completed
  const user = await User.findById(req.userId);
  const skill = await Skill.findById(req.params.skillId)
    .select('title description category aliases tags keywords searchTerms xpReward');
  
  if (skill && user) {
    const allCompleted = userMissions.length === missions.length && 
                        userMissions.every(um => um.status === 'completed');
    
    if (allCompleted && !user.completedSkills.some(cs => cs.skillId.toString() === skill._id.toString())) {
      user.completedSkills.push({
        skillId: skill._id,
        completedAt: new Date(),
        xpEarned: skill.xpReward
      });
      
      user.activeSkills = user.activeSkills.filter(s => s.toString() !== skill._id.toString());
      mergeProfileKeywords(user, skill);
      user.addXP(skill.xpReward);
      await user.save();
      
      await checkAndAwardAchievements(user);
    }
  }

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

  successResponse(res, { missions: missionsWithStatus });
});

export const getMissionById = asyncHandler(async (req, res) => {
  const mission = await Mission.findById(req.params.id);
  if (!mission) {
    return notFoundResponse(res, 'Mission not found');
  }

  const userMission = await UserMission.findOne({
    userId: req.userId,
    missionId: mission._id
  });

  successResponse(res, {
    mission: {
      ...mission.toObject(),
      status: userMission?.status || 'locked',
      attempts: userMission?.attempts || 0,
      score: userMission?.score || 0,
      userAnswer: userMission?.userAnswer
    }
  });
});

export const startMission = asyncHandler(async (req, res) => {
  const userMission = await UserMission.findOne({
    userId: req.userId,
    missionId: req.params.id
  });

  if (!userMission) {
    return notFoundResponse(res, 'Mission not found');
  }

  if (userMission.status === 'locked') {
    return errorResponse(res, 'Mission is locked', 400);
  }

  if (userMission.status !== 'completed') {
    userMission.status = 'in_progress';
    await userMission.save();
  }

  successResponse(res, { userMission }, 'Mission started');
});

export const submitMission = asyncHandler(async (req, res) => {
  const { answer, success, score: providedScore } = req.body;
  const mission = await Mission.findById(req.params.id);
  
  if (!mission) {
    return notFoundResponse(res, 'Mission not found');
  }

  const userMission = await UserMission.findOne({
    userId: req.userId,
    missionId: mission._id
  });

  if (!userMission) {
    return notFoundResponse(res, 'User mission not found');
  }

    userMission.attempts += 1;
    userMission.userAnswer = answer;

    let isCorrect = false;
    let score = 0;

    // Handle different mission types
    if (
      mission.type === 'reading' ||
      mission.type === 'coding' ||
      mission.type === 'video' ||
      mission.type === 'pdf'
    ) {
      // Reading, coding, video, and PDF missions are auto-success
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
    } else if (mission.type === 'final_boss') {
      if (providedScore !== undefined) {
        score = providedScore;
        isCorrect = score >= 70;
      } else {
        const stages = mission.content?.stages || [];
        const stageAnswers = Array.isArray(answer?.stages)
          ? answer.stages
          : Array.isArray(answer)
          ? answer
          : [];

        const resolveStageAnswer = (stageAnswer) => {
          if (!stageAnswer) return stageAnswer;
          if (stageAnswer.answer !== undefined) return stageAnswer.answer;
          return stageAnswer;
        };

        const stageScores = stages.map((stage, index) => {
          const stageAnswer = resolveStageAnswer(stageAnswers[index]);

          if (stage.type === 'mcq') {
            const questions = stage.content?.questions || [];
            let correctCount = 0;
            questions.forEach((question, qIndex) => {
              const selected =
                Array.isArray(stageAnswer)
                  ? stageAnswer[qIndex]
                  : stageAnswer?.[qIndex];
              if (selected === question.correctAnswer) {
                correctCount += 1;
              }
            });
            const stageScore = questions.length
              ? (correctCount / questions.length) * 100
              : 0;
            return {
              score: stageScore,
              success: stageScore >= 70,
            };
          }

          if (stage.type === 'matching') {
            const pairs = stage.content?.pairs || [];
            let correctCount = 0;
            pairs.forEach((pair) => {
              if (stageAnswer?.[pair.left] === pair.right) {
                correctCount += 1;
              }
            });
            const stageScore = pairs.length
              ? (correctCount / pairs.length) * 100
              : 0;
            return {
              score: stageScore,
              success: stageScore >= 70,
            };
          }

          if (stage.type === 'writing') {
            const text = typeof stageAnswer === 'string' ? stageAnswer : '';
            const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
            const minWords = stage.content?.minWords || 50;
            const stageScore = Math.min(
              100,
              minWords ? (wordCount / minWords) * 100 : 0
            );
            return {
              score: stageScore,
              success: wordCount >= minWords,
            };
          }

          if (stage.type === 'reading') {
            const completed =
              stageAnswer === true || stageAnswer?.completed === true;
            return {
              score: completed ? 100 : 0,
              success: completed,
            };
          }

          if (stage.type === 'coding') {
            return {
              score: 100,
              success: true,
            };
          }

          return { score: 0, success: false };
        });

        const totalScore = stageScores.length
          ? stageScores.reduce((sum, stage) => sum + stage.score, 0) /
            stageScores.length
          : 0;

        score = Math.round(totalScore);
        isCorrect = stageScores.every((stage) => stage.success) && score >= 70;
      }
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
      }
      
      // Check if ALL missions in this skill are completed
      const skill = await Skill.findById(mission.skillId)
        .select('title description category aliases tags keywords searchTerms xpReward');
      const userSkillMissions = await UserMission.find({
        userId: req.userId,
        missionId: { $in: allMissions.map(m => m._id) }
      });

      // Important: Check if we have UserMission records for ALL missions
      // AND all of them are completed
      const allCompleted = userSkillMissions.length === allMissions.length && 
                          userSkillMissions.every(um => um.status === 'completed');
      
      let skillCompleted = false;
      
      if (allCompleted && !user.completedSkills.some(cs => cs.skillId.toString() === skill._id.toString())) {
        console.log('✅ Skill completed:', skill.title);
        
        skillCompleted = true;
        
        // Add to completed skills
        user.completedSkills.push({
          skillId: skill._id,
          completedAt: new Date(),
          xpEarned: skill.xpReward
        });
        
        // Remove from active skills
        user.activeSkills = user.activeSkills.filter(s => s.toString() !== skill._id.toString());
        
        // Award skill completion XP
        mergeProfileKeywords(user, skill);
        user.addXP(skill.xpReward);
        await user.save();
        
        // Check achievements again after skill completion
        await checkAndAwardAchievements(user);
      }

      await userMission.save();

    successResponse(res, {
      success: true,
      xpEarned: mission.xpReward,
      score,
      userMission,
      skillCompleted,
      newAchievements: newAchievements.length > 0 ? newAchievements : undefined
    }, 'Mission completed!');
  } else {
    userMission.status = 'failed';
    await userMission.save();

    successResponse(res, {
      success: false,
      score,
      userMission
    }, 'Mission failed. Try again!');
  }
});

export const retryMission = asyncHandler(async (req, res) => {
  const userMission = await UserMission.findOne({
    userId: req.userId,
    missionId: req.params.id
  });

  if (!userMission) {
    return notFoundResponse(res, 'Mission not found');
  }

  userMission.status = 'available';
  await userMission.save();

  successResponse(res, { userMission }, 'Mission reset for retry');
});

export const runMissionCode = asyncHandler(async (req, res) => {
  const mission = await Mission.findById(req.params.id);
  if (!mission) {
    return notFoundResponse(res, 'Mission not found');
  }

  if (mission.type !== 'coding') {
    return errorResponse(res, 'Mission is not a coding challenge', 400);
  }

  const { code, language } = req.body || {};
  if (!code || typeof code !== 'string') {
    return errorResponse(res, 'Code is required', 400);
  }

  const testCases = Array.isArray(mission.content?.testCases)
    ? mission.content.testCases
    : [];

  if (!testCases.length) {
    return errorResponse(res, 'No test cases configured for this mission', 400);
  }

  const lang = String(language || 'javascript').toLowerCase();
  const runner = lang === 'python' || lang === 'py' ? runPython : runJavaScript;

  const results = [];
  let passedCount = 0;

  for (const testCase of testCases) {
    const { input, expected, raw } = parseTestCase(testCase);
    if (!expected) {
      results.push({
        input,
        expected: '',
        output: '',
        status: 'skipped',
        raw,
        message: 'No expected output provided',
      });
      continue;
    }

    try {
      const output = await runner(code, input);
      const passed = normalizeOutput(output) === normalizeOutput(expected);
      if (passed) {
        passedCount += 1;
      }
      results.push({
        input,
        expected,
        output,
        status: passed ? 'passed' : 'failed',
        raw,
      });
    } catch (error) {
      results.push({
        input,
        expected,
        output: '',
        status: 'error',
        raw,
        message: error.message || 'Execution failed',
      });
    }
  }

  const runnableTests = results.filter((item) => item.status !== 'skipped');
  const total = runnableTests.length;
  const allPassed = total > 0 && passedCount === total;

  successResponse(
    res,
    {
      passed: allPassed,
      passedCount,
      total,
      results,
    },
    'Code executed'
  );
});
