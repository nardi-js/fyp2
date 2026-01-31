import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Zap, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";
import { missionService } from "../../services";
import { cacheManager } from "../../lib/cache";
import { useAuthStore } from "../../store/user-personalization/authStore";
import GamePanel from "../../components/skill-mission/mission/GamePanel";
import BattleVisualization from "../../components/skill-mission/mission/BattleVisualization";
import QuestionProgress from "../../components/skill-mission/mission/QuestionProgress";
import AnswerOption from "../../components/skill-mission/mission/AnswerOption";
import ReadingContent from "../../components/skill-mission/mission/ReadingContent";
import VideoContent from "../../components/skill-mission/mission/VideoContent";
import PdfContent from "../../components/skill-mission/mission/PdfContent";
import CodingChallenge from "../../components/skill-mission/mission/CodingChallenge";
import WritingPrompt from "../../components/skill-mission/mission/WritingPrompt";
import MatchingQuestion from "../../components/skill-mission/mission/MatchingQuestion";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import MissionResult from "../../components/shared/MissionResult";

const MissionPlay = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);

  const [mission, setMission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [matchedOptions, setMatchedOptions] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [monsterHealth, setMonsterHealth] = useState(100);
  const [playerHealth, setPlayerHealth] = useState(100);
  const [showVictory, setShowVictory] = useState(false);
  const [showDefeat, setShowDefeat] = useState(false);
  const [isAttacking, setIsAttacking] = useState(false);
  const [monsterAttack, setMonsterAttack] = useState(false);
  const [readingComplete, setReadingComplete] = useState(false);
  const [videoComplete, setVideoComplete] = useState(false);
  const [pdfComplete, setPdfComplete] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [isAnswering, setIsAnswering] = useState(false);
  const [bossStageIndex, setBossStageIndex] = useState(0);
  const [bossStageResults, setBossStageResults] = useState([]);
  const [codingLanguage, setCodingLanguage] = useState("javascript");
  const [codeRunResult, setCodeRunResult] = useState(null);
  const [isRunningCode, setIsRunningCode] = useState(false);
  const [canSubmitCode, setCanSubmitCode] = useState(false);

  useEffect(() => {
    fetchMission();
  }, [id]);

  const isFinalBoss = mission?.type === "final_boss";
  const bossStages = isFinalBoss ? mission.content?.stages || [] : [];
  const currentStage = isFinalBoss ? bossStages[bossStageIndex] : null;
  const activeType = isFinalBoss ? currentStage?.type : mission?.type;
  const activeContent = isFinalBoss
    ? currentStage?.content || {}
    : mission?.content || {};
  const missionTypeLabel =
    mission?.type === "final_boss" ? "FINAL BOSS" : mission?.type;

  const resetStageState = ({ resetHealth = true, keepAnswering = true } = {}) => {
    setCurrentQuestionIndex(0);
    setAnswers({});
    setCorrectAnswers(0);
    setMatchedOptions([]);
    setReadingComplete(false);
    setVideoComplete(false);
    setPdfComplete(false);
    setSubmitting(false);
    setIsAttacking(false);
    setMonsterAttack(false);
    setShowVictory(false);
    setShowDefeat(false);
    setCodeRunResult(null);
    setCanSubmitCode(false);
    if (resetHealth) {
      setMonsterHealth(100);
      setPlayerHealth(100);
    }
    if (!keepAnswering) {
      setIsAnswering(false);
    }
  };

  const computeFinalBossScore = (results) => {
    if (!results.length) return 0;
    const total = results.reduce((sum, stage) => sum + (stage.score || 0), 0);
    return Math.round(total / results.length);
  };

  const submitMissionResult = async ({ success, score, answer }) => {
    try {
      setFinalScore(score);

      const data = await missionService.submitMission(id, {
        answer,
        success,
        score,
      });

      // Invalidate cache after mission complete to refresh data
      cacheManager.remove("dashboard");
      cacheManager.remove("skills");

      const optimisticallyUnlockNextMission = () => {
        if (!success || !mission?.skillId) return;
        const cacheKey = `missions_${mission.skillId}`;
        const cached = cacheManager.get(cacheKey);
        if (!Array.isArray(cached) || cached.length === 0) return;

        const updated = cached.map((item) => {
          if (item._id === mission._id) {
            return { ...item, status: "completed" };
          }
          return item;
        });

        const currentIndex = updated.findIndex((item) => item._id === mission._id);
        if (currentIndex >= 0) {
          const next = updated[currentIndex + 1];
          if (next && next.status === "locked") {
            updated[currentIndex + 1] = { ...next, status: "available" };
          }
        }

        cacheManager.set(cacheKey, updated);
      };

      if (success) {
        optimisticallyUnlockNextMission();
        updateUser({ xp: user.xp + (data.xpEarned || mission.xpReward) });

        // Check if skill is completed
        if (data.skillCompleted) {
          // Skill completed! Show special notification
          toast.success("🎉 Skill Completed! Redirecting to Skills page...", {
            duration: 3000,
            style: {
              background: "#10b981",
              color: "#fff",
              fontWeight: "bold",
            },
          });

          setTimeout(() => {
            navigate("/skills");
          }, 3000);
        } else {
          // Still have more missions, go to mission list
          setTimeout(() => {
            navigate(`/missions/${mission.skillId}`, {
              replace: true,
              state: { refresh: Date.now() },
            });
          }, 3000);
        }
      } else {
        setTimeout(() => {
          navigate(`/missions/${mission.skillId}`);
        }, 2500);
      }
    } catch (error) {
      toast.error("Failed to submit mission");
    }
  };

  const handleFinalBossStageComplete = ({ success, score, answer }) => {
    const stageResult = {
      type: activeType,
      title: currentStage?.title,
      score,
      answer,
    };
    const nextResults = [...bossStageResults, stageResult];
    setBossStageResults(nextResults);

    if (!success) {
      const finalScore = computeFinalBossScore(nextResults);
      setShowDefeat(true);
      submitMissionResult({
        success: false,
        score: finalScore,
        answer: { stages: nextResults },
      });
      return;
    }

    const isLastStage = bossStageIndex >= bossStages.length - 1;
    if (isLastStage) {
      const finalScore = computeFinalBossScore(nextResults);
      const finalSuccess = finalScore >= 70;
      setShowVictory(finalSuccess);
      if (!finalSuccess) {
        setShowDefeat(true);
      }
      submitMissionResult({
        success: finalSuccess,
        score: finalScore,
        answer: { stages: nextResults },
      });
      return;
    }

    setBossStageIndex(bossStageIndex + 1);
    resetStageState({ resetHealth: true, keepAnswering: true });
  };

  const fetchMission = async () => {
    try {
      setBossStageIndex(0);
      setBossStageResults([]);
      resetStageState({ resetHealth: true, keepAnswering: false });

      const data = await missionService.getMissionById(id);
      setMission(data.mission);
      if (
        typeof data.mission?.userAnswer === "string" &&
        data.mission.type === "writing"
      ) {
        setAnswers({ 0: data.mission.userAnswer });
      }

      if (data.mission.status === "locked") {
        toast.error("This mission is locked");
        navigate(`/missions/${data.mission.skillId}`);
        return;
      }

      // Start mission for any status except locked (allows retaking completed missions)
      await missionService.startMission(id);
    } catch (error) {
      toast.error("Failed to load mission");
    } finally {
      setLoading(false);
    }
  };

  const handleMissionComplete = async (success, currentAnswers = null) => {
    try {
      if (isFinalBoss) {
        return;
      }

      // Use passed answers if available (for when state hasn't updated yet), otherwise fall back to state
      const answersToUse = currentAnswers || answers;
      let finalAnswer = answersToUse[0];
      let score = 0;

      if (activeType === "mcq") {
        const questions = activeContent.questions || [];
        // Calculate score from answers object to ensure accuracy
        let correctCount = 0;
        questions.forEach((question, index) => {
          if (answersToUse[index] === question.correctAnswer) {
            correctCount++;
          }
        });
        score = Math.round((correctCount / questions.length) * 100);
        finalAnswer = answersToUse;
      } else if (activeType === "matching") {
        const pairs = activeContent.pairs || [];
        const matchingAnswer = {};
        let correctCount = 0;

        pairs.forEach((pair, index) => {
          if (answersToUse[index]) {
            matchingAnswer[pair.left] = answersToUse[index];
            // Check if answer is correct
            if (answersToUse[index] === pair.right) {
              correctCount++;
            }
          }
        });

        score = Math.round((correctCount / pairs.length) * 100);
        finalAnswer = matchingAnswer;
      } else if (activeType === "coding") {
        finalAnswer = answersToUse[0];
        score = 100;
      } else if (activeType === "writing") {
        finalAnswer = answersToUse[0];
        // Score calculation logic is handled by backend based on word count
        // But we can estimate it here for immediate feedback if needed
        score = 100;
      } else if (activeType === "reading") {
        score = 100;
      } else if (activeType === "video") {
        score = 100;
      } else if (activeType === "pdf") {
        score = 100;
      }

      await submitMissionResult({
        success,
        score,
        answer: finalAnswer,
      });
    } catch (error) {
      toast.error("Failed to submit mission");
    }
  };

  const renderReadingContent = () => {
    return (
      <ReadingContent
        content={activeContent.readingMaterial}
        onComplete={() => {
          setReadingComplete(true);
          setIsAttacking(true);
          setTimeout(() => {
            setMonsterHealth(0);
            setIsAttacking(false);
          }, 500);
          if (isFinalBoss) {
            setTimeout(() => {
              handleFinalBossStageComplete({
                success: true,
                score: 100,
                answer: { completed: true },
              });
            }, 900);
          } else {
            setTimeout(() => {
              setShowVictory(true);
              handleMissionComplete(true);
            }, 1500);
          }
        }}
      />
    );
  };

  const renderVideoContent = () => {
    return (
      <VideoContent
        content={activeContent}
        onComplete={() => {
          setVideoComplete(true);
          setIsAttacking(true);
          setTimeout(() => {
            setMonsterHealth(0);
            setIsAttacking(false);
          }, 500);
          if (isFinalBoss) {
            setTimeout(() => {
              handleFinalBossStageComplete({
                success: true,
                score: 100,
                answer: { completed: true },
              });
            }, 900);
          } else {
            setTimeout(() => {
              setShowVictory(true);
              handleMissionComplete(true);
            }, 1500);
          }
        }}
      />
    );
  };

  const renderPdfContent = () => {
    return (
      <PdfContent
        content={activeContent}
        onComplete={() => {
          setPdfComplete(true);
          setIsAttacking(true);
          setTimeout(() => {
            setMonsterHealth(0);
            setIsAttacking(false);
          }, 500);
          if (isFinalBoss) {
            setTimeout(() => {
              handleFinalBossStageComplete({
                success: true,
                score: 100,
                answer: { completed: true },
              });
            }, 900);
          } else {
            setTimeout(() => {
              setShowVictory(true);
              handleMissionComplete(true);
            }, 1500);
          }
        }}
      />
    );
  };

  const handleAnswerQuestion = (answer) => {
    setIsAnswering(true); // Switch to battle view
    const questions = activeContent.questions || [];
    const currentQuestion = questions[currentQuestionIndex];

    // Update answers state immediately
    const newAnswers = {
      ...answers,
      [currentQuestionIndex]: answer,
    };
    setAnswers(newAnswers);

    if (answer === currentQuestion.correctAnswer) {
      setCorrectAnswers(correctAnswers + 1);
      setIsAttacking(true);
      const newMonsterHealth = Math.max(
        0,
        monsterHealth - 100 / questions.length
      );
      setMonsterHealth(newMonsterHealth);

      setTimeout(() => setIsAttacking(false), 600);

      // Check if this is the last question
      if (currentQuestionIndex === questions.length - 1) {
        // Last question - wait a bit for UI to update (show green dot)
        setTimeout(() => {
          const finalCorrect = correctAnswers + 1;
          const successRate = (finalCorrect / questions.length) * 100;

          if (isFinalBoss) {
            setTimeout(() => {
              if (successRate >= 70) {
                setMonsterHealth(0);
              }
              handleFinalBossStageComplete({
                success: successRate >= 70,
                score: Math.round(successRate),
                answer: newAnswers,
              });
            }, 800);
          } else {
            if (successRate >= 70) {
              setTimeout(() => {
                setMonsterHealth(0);
                setShowVictory(true);
                handleMissionComplete(true, newAnswers);
              }, 800);
            } else {
              setTimeout(() => {
                setShowDefeat(true);
                handleMissionComplete(false, newAnswers);
              }, 800);
            }
          }
        }, 400); // Wait 400ms for green dot to show
      } else {
        // Not last question, continue
        setTimeout(() => {
          setCurrentQuestionIndex(currentQuestionIndex + 1);
        }, 800);
      }
    } else {
      // Trigger monster attack animation
      setMonsterAttack(true);
      setTimeout(() => setMonsterAttack(false), 600);

      const newPlayerHealth = Math.max(0, playerHealth - 20);
      setPlayerHealth(newPlayerHealth);
      toast.error("Wrong answer! You took damage!");

      if (newPlayerHealth === 0) {
        const successRate = (correctAnswers / questions.length) * 100;
        if (isFinalBoss) {
          handleFinalBossStageComplete({
            success: false,
            score: Math.round(successRate),
            answer: newAnswers,
          });
        } else {
          setShowDefeat(true);
          setTimeout(() => {
            handleMissionComplete(false, newAnswers);
          }, 2000);
        }
      } else {
        // Still alive, continue to next question after showing error
        if (currentQuestionIndex < questions.length - 1) {
          setTimeout(() => {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
          }, 1500);
        } else {
          // Last question and failed - show defeat
          const successRate = (correctAnswers / questions.length) * 100;
          if (isFinalBoss) {
            setTimeout(() => {
              handleFinalBossStageComplete({
                success: false,
                score: Math.round(successRate),
                answer: newAnswers,
              });
            }, 1500);
          } else {
            setTimeout(() => {
              setShowDefeat(true);
              handleMissionComplete(false, newAnswers);
            }, 1500);
          }
        }
      }
    }
  };

  const renderMCQContent = () => {
    const questions = activeContent.questions || [];
    const currentQuestion = questions[currentQuestionIndex];

    if (!currentQuestion) return null;

    return (
      <div className="space-y-6">
        <QuestionProgress
          currentIndex={currentQuestionIndex}
          total={questions.length}
          correctAnswers={correctAnswers}
          answers={answers}
        />

        <h2 className="text-lg md:text-2xl font-bold mb-4 md:mb-6">
          {currentQuestion.question}
        </h2>

        <div className="space-y-3">
          {currentQuestion.options.map((option, index) => (
            <AnswerOption
              key={index}
              option={option}
              index={index}
              isSelected={answers[currentQuestionIndex] === option}
              isDisabled={!!answers[currentQuestionIndex]}
              onClick={handleAnswerQuestion}
            />
          ))}
        </div>
      </div>
    );
  };

  const handleAnswerMatching = (selectedOption) => {
    setIsAnswering(true); // Switch to battle view
    const pairs = activeContent.pairs || [];
    const currentPair = pairs[currentQuestionIndex];

    // Create newAnswers with the current selection included
    const newAnswers = {
      ...answers,
      [currentQuestionIndex]: selectedOption,
    };
    setAnswers(newAnswers);

    if (selectedOption === currentPair.right) {
      const newCorrect = correctAnswers + 1;
      setCorrectAnswers(newCorrect);
      setMatchedOptions([...matchedOptions, selectedOption]);

      setIsAttacking(true);
      const newMonsterHealth = Math.max(0, monsterHealth - 100 / pairs.length);
      setMonsterHealth(newMonsterHealth);

      setTimeout(() => setIsAttacking(false), 600);

      if (currentQuestionIndex === pairs.length - 1) {
        const successRate = (newCorrect / pairs.length) * 100;
        if (isFinalBoss) {
          setTimeout(() => {
            handleFinalBossStageComplete({
              success: successRate >= 70,
              score: Math.round(successRate),
              answer: newAnswers,
            });
          }, 1000);
        } else {
          if (successRate >= 70) {
            setTimeout(() => {
              setShowVictory(true);
              handleMissionComplete(true, newAnswers);
            }, 1000);
          } else {
            setTimeout(() => {
              setShowDefeat(true);
              handleMissionComplete(false, newAnswers);
            }, 1000);
          }
        }
      } else {
        setTimeout(() => {
          setCurrentQuestionIndex(currentQuestionIndex + 1);
        }, 800);
      }
    } else {
      // Trigger monster attack
      setMonsterAttack(true);
      setTimeout(() => setMonsterAttack(false), 600);

      const newPlayerHealth = Math.max(0, playerHealth - 20);
      setPlayerHealth(newPlayerHealth);
      toast.error("Wrong match! You took damage!");

      if (newPlayerHealth === 0) {
        const successRate = (correctAnswers / pairs.length) * 100;
        if (isFinalBoss) {
          handleFinalBossStageComplete({
            success: false,
            score: Math.round(successRate),
            answer: newAnswers,
          });
        } else {
          setShowDefeat(true);
          setTimeout(() => {
            handleMissionComplete(false, newAnswers);
          }, 2000);
        }
      } else {
        if (currentQuestionIndex === pairs.length - 1) {
          const successRate = (correctAnswers / pairs.length) * 100;
          if (isFinalBoss) {
            setTimeout(() => {
              handleFinalBossStageComplete({
                success: successRate >= 70,
                score: Math.round(successRate),
                answer: newAnswers,
              });
            }, 1000);
          } else {
            if (successRate >= 70) {
              setTimeout(() => {
                setShowVictory(true);
                handleMissionComplete(true, newAnswers);
              }, 1000);
            } else {
              setTimeout(() => {
                setShowDefeat(true);
                handleMissionComplete(false, newAnswers);
              }, 1000);
            }
          }
        } else {
          setTimeout(() => {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
          }, 1500);
        }
      }
    }
  };

  const renderMatchingContent = () => {
    const pairs = activeContent.pairs || [];
    const currentPair = pairs[currentQuestionIndex];

    if (!currentPair) return null;

    // Filter out options that have already been correctly matched
    const availableOptions = pairs
      .map((p) => p.right)
      .filter((opt) => !matchedOptions.includes(opt))
      .sort(() => Math.random() - 0.5);

    return (
      <div className="space-y-6">
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-4">
              <h2 className="text-2xl font-bold">Match the Pair</h2>
              <span className="text-sm text-green-400 font-semibold">
                Score: {correctAnswers}/{pairs.length}
              </span>
            </div>
            <div className="flex gap-1">
              {pairs.map((_, idx) => (
                <div
                  key={idx}
                  className={`w-2 h-2 rounded-full ${
                    idx === currentQuestionIndex
                      ? "bg-game-purple"
                      : answers[idx]
                      ? "bg-green-500"
                      : "bg-gray-600"
                  }`}
                />
              ))}
            </div>
          </div>
          <div className="w-full bg-white/10 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-game-purple to-game-pink h-2 rounded-full transition-all"
              style={{
                width: `${((currentQuestionIndex + 1) / pairs.length) * 100}%`,
              }}
            />
          </div>
        </div>

        <div className="bg-white/5 p-8 rounded-lg border-2 border-white/10 text-center">
          <p className="text-gray-400 text-sm mb-4">Find the match for:</p>
          <h3 className="text-3xl font-bold text-game-cyan mb-8">
            {currentPair.left}
          </h3>

          <div className="max-w-md mx-auto">
            <select
              value=""
              onChange={(e) => handleAnswerMatching(e.target.value)}
              disabled={answers[currentQuestionIndex]}
              className="w-full p-4 bg-white border-2 border-purple-300 rounded-lg focus:outline-none focus:border-purple-500 text-gray-800 transition-colors appearance-none cursor-pointer hover:border-purple-400 text-lg"
            >
              <option value="" className="bg-white text-gray-500">
                Select matching description...
              </option>
              {availableOptions.map((option, i) => (
                <option
                  key={i}
                  value={option}
                  className="bg-white text-gray-800 py-2"
                >
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    );
  };

  const handleSubmitCoding = () => {
    setIsAnswering(true); // Switch to battle view
    setSubmitting(true);

    // Simulate running tests
    setTimeout(() => {
      setIsAttacking(true);
      setMonsterHealth(0);
      setTimeout(() => {
        setIsAttacking(false);
        if (isFinalBoss) {
          handleFinalBossStageComplete({
            success: true,
            score: 100,
            answer: answers[0] || activeContent.starterCode || "",
          });
        } else {
          setShowVictory(true);
          handleMissionComplete(true);
        }
      }, 1000);
    }, 1500);
  };

  const renderCodingContent = () => {
    const codeValue = answers[0] ?? activeContent.starterCode ?? "";
    return (
      <CodingChallenge
        content={activeContent}
        answer={codeValue}
        language={codingLanguage}
        onLanguageChange={(value) => {
          setCodingLanguage(value);
          setCodeRunResult(null);
          setCanSubmitCode(false);
        }}
        onAnswerChange={(value) => {
          setAnswers({ ...answers, 0: value });
          setIsAnswering(true); // Show battle when typing
          setCodeRunResult(null);
          setCanSubmitCode(false);
        }}
        onRun={async () => {
          if (!codeValue) {
            toast.error("Please write your code first");
            return;
          }
          try {
            setIsRunningCode(true);
            setAnswers({ ...answers, 0: codeValue });
            const result = await missionService.runMissionCode(id, {
              code: codeValue,
              language: codingLanguage,
            });
            setCodeRunResult(result);
            setCanSubmitCode(result.passed);
            if (!result.passed) {
              toast.error("Some tests failed. Fix your code first.");
            } else {
              toast.success("All tests passed! You can submit now.");
            }
          } catch (error) {
            toast.error(
              error.response?.data?.message || "Failed to run code"
            );
          } finally {
            setIsRunningCode(false);
          }
        }}
        runResult={codeRunResult}
        isRunning={isRunningCode}
        canSubmit={canSubmitCode}
        onSubmit={() => {
          if (!canSubmitCode) {
            toast.error("Run tests and pass them before submit");
            return;
          }
          setAnswers({ ...answers, 0: codeValue });
          handleSubmitCoding();
        }}
      />
    );
  };

  const handleSubmitWriting = () => {
    setIsAnswering(true); // Switch to battle view
    setSubmitting(true);

    // Simulate submission and evaluation
    setTimeout(() => {
      setIsAttacking(true);
      setMonsterHealth(0);
      setTimeout(() => {
        setIsAttacking(false);
        if (isFinalBoss) {
          const text = answers[0] || "";
          const minWords = activeContent.minWords || 50;
          const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
          const score = Math.min(
            100,
            minWords ? (wordCount / minWords) * 100 : 0
          );
          handleFinalBossStageComplete({
            success: wordCount >= minWords,
            score: Math.round(score),
            answer: text,
          });
        } else {
          setShowVictory(true);
          handleMissionComplete(true);
        }
      }, 1000);
    }, 1000);
  };

  const renderWritingContent = () => {
    return (
      <WritingPrompt
        content={activeContent}
        answer={answers[0] || ""}
        onAnswerChange={(value) => {
          setAnswers({ ...answers, 0: value });
          setIsAnswering(true); // Show battle when typing
        }}
        onSubmit={handleSubmitWriting}
      />
    );
  };

  const renderFinalBossContent = () => {
    if (!bossStages.length) {
      return (
        <div className="text-center py-12">
          <p className="text-gray-400">Final boss has no stages yet.</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2">
          <div className="text-sm font-semibold text-amber-700">
            Stage {bossStageIndex + 1} of {bossStages.length}
          </div>
          <div className="text-xs font-bold uppercase text-slate-600">
            {activeType || "Stage"}
          </div>
        </div>
        {currentStage?.title && (
          <h2 className="text-xl font-bold text-slate-900">
            {currentStage.title}
          </h2>
        )}
        {activeType === "reading" && renderReadingContent()}
        {activeType === "video" && renderVideoContent()}
        {activeType === "pdf" && renderPdfContent()}
        {activeType === "mcq" && renderMCQContent()}
        {activeType === "matching" && renderMatchingContent()}
        {activeType === "coding" && renderCodingContent()}
        {activeType === "writing" && renderWritingContent()}
      </div>
    );
  };

  const renderMissionContent = () => {
    if (!mission) return null;

    if (isFinalBoss) {
      return renderFinalBossContent();
    }

    if (activeType === "reading") {
      return readingComplete ? (
        <div className="text-center py-12">
          <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-green-400 mb-2">
            Reading Complete!
          </h3>
          <p className="text-gray-400">Returning to missions...</p>
        </div>
      ) : (
        renderReadingContent()
      );
    }

    if (activeType === "video") {
      return videoComplete ? (
        <div className="text-center py-12">
          <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-green-400 mb-2">
            Video Complete!
          </h3>
          <p className="text-gray-400">Returning to missions...</p>
        </div>
      ) : (
        renderVideoContent()
      );
    }

    if (activeType === "pdf") {
      return pdfComplete ? (
        <div className="text-center py-12">
          <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-green-400 mb-2">
            Slide Complete!
          </h3>
          <p className="text-gray-400">Returning to missions...</p>
        </div>
      ) : (
        renderPdfContent()
      );
    }

    if (activeType === "mcq") {
      return renderMCQContent();
    }

    if (activeType === "matching") {
      return renderMatchingContent();
    }

    if (activeType === "coding") {
      return renderCodingContent();
    }

    if (activeType === "writing") {
      return renderWritingContent();
    }

    return (
      <div className="text-center py-12">
        <p className="text-gray-400">Mission type: {mission.type}</p>
        <p className="text-sm text-gray-500 mt-2">
          Full implementation coming soon...
        </p>
      </div>
    );
  };

  if (loading) {
    return <LoadingSpinner message="Loading mission..." />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-cyan-50 pb-8">
      <div className="p-4 pt-6 md:p-6 md:pt-8 lg:p-8 max-w-[1800px] mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate(`/missions/${mission?.skillId}`)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Missions
          </button>

        </div>

        {/* Mission Title */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="game-card p-4 rounded-xl shadow-lg mb-6"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-xl md:text-2xl font-bold">
                {mission?.title}
              </h1>
              <p className="text-gray-600 text-xs md:text-sm">
                {mission?.description}
              </p>
            </div>
            <div className="flex items-center gap-2 md:gap-4 flex-wrap">
              <div className="flex items-center gap-1 md:gap-2 px-3 md:px-4 py-1.5 md:py-2 bg-game-gold/20 rounded-lg">
                <Zap className="w-4 h-4 md:w-5 md:h-5 text-game-gold" />
                <span className="font-bold text-game-gold text-sm md:text-base">
                  +{mission?.xpReward} XP
                </span>
              </div>
              <div className="px-3 md:px-4 py-1.5 md:py-2 bg-purple-500/20 rounded-lg">
                <span className="font-bold text-purple-400 uppercase text-xs md:text-sm">
                  {missionTypeLabel}
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Split Panel Layout */}
        <GamePanel
          leftPanelClassName="bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 shadow-2xl border border-slate-800/80 min-h-0"
          leftPanelContentClassName="min-h-0"
          leftPanel={
            <div className="h-full flex flex-col gap-4">
              {/* Status Indicator */}
              {isAnswering && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-red-500/20 border border-red-500/50 rounded-lg px-4 py-2 flex items-center justify-center gap-2"
                >
                  <span className="text-red-300 font-bold text-sm">
                    ⚔️ BATTLE IN PROGRESS
                  </span>
                  <motion.span
                    animate={{ opacity: [1, 0.3, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="w-2 h-2 bg-red-500 rounded-full"
                  />
                </motion.div>
              )}

              {/* Battle View */}
              <div className="flex-none sm:flex-1 min-h-0 sm:min-h-[300px]">
                <BattleVisualization
                  userCharacter={user?.character}
                  playerImage={user?.profileImage}
                  monster={mission?.monster}
                  playerHealth={playerHealth}
                  monsterHealth={monsterHealth}
                  isAttacking={isAttacking}
                  monsterAttack={monsterAttack}
                  showVictory={showVictory}
                  showDefeat={showDefeat}
                />
              </div>
            </div>
          }
          rightPanel={<div>{renderMissionContent()}</div>}
        />
      </div>

      {/* Victory/Defeat Modals */}
      {showVictory && (
        <MissionResult
          type="victory"
          score={finalScore}
          xpEarned={mission.xpReward}
          onContinue={() => {
            window.location.assign(`/missions/${mission.skillId}`);
          }}
          skillName={mission.skillName}
        />
      )}

      {showDefeat && (
        <MissionResult
          type="defeat"
          score={finalScore}
          xpEarned={0}
          onContinue={() => {
            window.location.assign(`/missions/${mission.skillId}`);
          }}
          skillName={mission.skillName}
        />
      )}
    </div>
  );
};

export default MissionPlay;
