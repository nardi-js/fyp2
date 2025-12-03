import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Zap, CheckCircle, BookOpen, Code, PenTool } from 'lucide-react';
import toast from 'react-hot-toast';
import ReactMarkdown from 'react-markdown';
import api from '../lib/api';
import { useAuthStore } from '../store/authStore';
import BattleArena from '../components/BattleArena';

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

  useEffect(() => {
    fetchMission();
  }, [id]);

  const fetchMission = async () => {
    try {
      const { data } = await api.get(`/missions/${id}`);
      setMission(data.mission);
      
      if (data.mission.status === 'locked') {
        toast.error('This mission is locked');
        navigate(`/dashboard/missions/${data.mission.skillId}`);
      }
      
      if (data.mission.status !== 'in_progress' && data.mission.status !== 'completed') {
        await api.post(`/missions/${id}/start`);
      }
    } catch (error) {
      toast.error('Failed to load mission');
    } finally {
      setLoading(false);
    }
  };

  const handleMissionComplete = async (success) => {
    try {
      let finalAnswer = answers[0];
      let score = 0;
      
      if (mission.type === 'mcq') {
        const questions = mission.content.questions || [];
        score = (correctAnswers / questions.length) * 100;
        finalAnswer = answers;
      } else if (mission.type === 'matching') {
        const pairs = mission.content.pairs || [];
        const matchingAnswer = {};
        
        pairs.forEach((pair, index) => {
          if (answers[index]) {
            matchingAnswer[pair.left] = answers[index];
          }
        });
        
        score = (correctAnswers / pairs.length) * 100;
        finalAnswer = matchingAnswer;
      } else if (mission.type === 'coding') {
        finalAnswer = answers[0];
        score = 100;
      } else if (mission.type === 'writing') {
        finalAnswer = answers[0];
        // Score calculation logic is handled by backend based on word count
        // But we can estimate it here for immediate feedback if needed
        score = 100;
      }
      
      const { data } = await api.post(`/missions/${id}/submit`, { 
        answer: finalAnswer,
        success,
        score 
      });

      if (success) {
        updateUser({ xp: user.xp + (data.xpEarned || mission.xpReward) });
        setTimeout(() => {
          navigate(`/dashboard/missions/${mission.skillId}`);
        }, 3000);
      } else {
        setTimeout(() => {
          navigate(`/dashboard/missions/${mission.skillId}`);
        }, 2500);
      }
    } catch (error) {
      toast.error('Failed to submit mission');
    }
  };

  const renderReadingContent = () => {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3 mb-4">
          <BookOpen className="w-5 h-5 md:w-6 md:h-6 text-game-cyan" />
          <h2 className="text-xl md:text-2xl font-bold">Reading Material</h2>
        </div>
        
        <div className="prose prose-invert prose-sm md:prose-base lg:prose-lg max-w-none text-gray-300 leading-relaxed">
          <ReactMarkdown
            components={{
              h1: ({node, ...props}) => <h1 className="text-2xl md:text-3xl font-bold text-white mb-4 mt-6" {...props} />,
              h2: ({node, ...props}) => <h2 className="text-xl md:text-2xl font-bold text-white mb-3 mt-5" {...props} />,
              h3: ({node, ...props}) => <h3 className="text-lg md:text-xl font-bold text-white mb-2 mt-4" {...props} />,
              p: ({node, ...props}) => <p className="text-sm md:text-base text-gray-300 mb-4 leading-relaxed" {...props} />,
              ul: ({node, ...props}) => <ul className="list-disc list-inside mb-4 space-y-2 text-sm md:text-base" {...props} />,
              ol: ({node, ...props}) => <ol className="list-decimal list-inside mb-4 space-y-2 text-sm md:text-base" {...props} />,
              li: ({node, ...props}) => <li className="text-gray-300 ml-4" {...props} />,
              code: ({node, inline, ...props}) => 
                inline 
                  ? <code className="bg-game-purple/30 text-game-cyan px-1.5 py-0.5 rounded text-sm" {...props} />
                  : <code className="block bg-black/50 text-green-400 p-3 md:p-4 rounded-lg overflow-x-auto text-xs md:text-sm font-mono" {...props} />,
              pre: ({node, ...props}) => <pre className="bg-black/50 p-3 md:p-4 rounded-lg overflow-x-auto mb-4" {...props} />,
              blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-game-cyan pl-4 italic text-gray-400 my-4" {...props} />,
              strong: ({node, ...props}) => <strong className="text-white font-bold" {...props} />,
              em: ({node, ...props}) => <em className="text-game-cyan italic" {...props} />,
              a: ({node, ...props}) => <a className="text-game-cyan hover:text-game-purple underline" {...props} />,
            }}
          >
            {mission.content.readingMaterial}
          </ReactMarkdown>
        </div>

        <button
          onClick={() => {
            setReadingComplete(true);
            setIsAttacking(true);
            setTimeout(() => {
              setMonsterHealth(0);
              setIsAttacking(false);
            }, 500);
            setTimeout(() => {
              setShowVictory(true);
              handleMissionComplete(true);
            }, 1500);
          }}
          className="w-full px-4 md:px-6 py-3 md:py-4 bg-gradient-to-r from-game-cyan to-game-purple rounded-lg font-semibold hover:shadow-lg hover:shadow-game-cyan/50 transition-all flex items-center justify-center gap-2 text-sm md:text-base"
        >
          <CheckCircle className="w-4 h-4 md:w-5 md:h-5" />
          I've Read This - Continue
        </button>
      </div>
    );
  };

  const handleAnswerQuestion = (answer) => {
    const questions = mission.content.questions || [];
    const currentQuestion = questions[currentQuestionIndex];
    
    setAnswers({
      ...answers,
      [currentQuestionIndex]: answer
    });

    if (answer === currentQuestion.correctAnswer) {
      setCorrectAnswers(correctAnswers + 1);
      setIsAttacking(true);
      const newMonsterHealth = Math.max(0, monsterHealth - (100 / questions.length));
      setMonsterHealth(newMonsterHealth);
      
      setTimeout(() => setIsAttacking(false), 600);
      
      // Check if this is the last question
      if (currentQuestionIndex === questions.length - 1) {
        // Last question - check if we won
        const finalCorrect = correctAnswers + 1;
        const successRate = (finalCorrect / questions.length) * 100;
        
        if (successRate >= 70) {
          setTimeout(() => {
            setMonsterHealth(0);
            setShowVictory(true);
            handleMissionComplete(true);
          }, 1000);
        } else {
          setTimeout(() => {
            setShowDefeat(true);
            handleMissionComplete(false);
          }, 1000);
        }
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
      toast.error('Wrong answer! You took damage!');
      
      if (newPlayerHealth === 0) {
        setShowDefeat(true);
        setTimeout(() => {
          handleMissionComplete(false);
        }, 2000);
      } else {
        // Still alive, continue to next question after showing error
        if (currentQuestionIndex < questions.length - 1) {
          setTimeout(() => {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
          }, 1500);
        } else {
          // Last question and failed - show defeat
          setTimeout(() => {
            setShowDefeat(true);
            handleMissionComplete(false);
          }, 1500);
        }
      }
    }
  };

  const renderMCQContent = () => {
    const questions = mission.content.questions || [];
    const currentQuestion = questions[currentQuestionIndex];

    if (!currentQuestion) return null;

    return (
      <div className="space-y-6">
        <div className="mb-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-2 gap-2">
            <div className="flex items-center gap-2 md:gap-4">
              <span className="text-xs md:text-sm text-gray-400">
                Question {currentQuestionIndex + 1} of {questions.length}
              </span>
              <span className="text-xs md:text-sm text-green-400 font-semibold">
                Score: {correctAnswers}/{questions.length}
              </span>
            </div>
            <div className="flex gap-1">
              {questions.map((_, idx) => (
                <div
                  key={idx}
                  className={`w-2 h-2 rounded-full ${
                    idx === currentQuestionIndex
                      ? 'bg-game-purple'
                      : answers[idx]
                      ? 'bg-green-500'
                      : 'bg-gray-600'
                  }`}
                />
              ))}
            </div>
          </div>
          <div className="w-full bg-white/10 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-game-purple to-game-pink h-2 rounded-full transition-all"
              style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>

        <h2 className="text-lg md:text-2xl font-bold mb-4 md:mb-6">{currentQuestion.question}</h2>
        
        <div className="space-y-3">
          {currentQuestion.options.map((option, index) => (
            <motion.button
              key={index}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleAnswerQuestion(option)}
              disabled={answers[currentQuestionIndex]}
              className={`w-full p-3 md:p-4 rounded-lg text-left transition-all text-sm md:text-base ${
                answers[currentQuestionIndex] === option
                  ? 'bg-gradient-to-r from-game-purple to-game-pink border-2 border-game-purple'
                  : 'bg-white/5 border-2 border-white/10 hover:border-game-purple/50'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                  answers[currentQuestionIndex] === option ? 'border-white bg-white' : 'border-gray-400'
                }`}>
                  {answers[currentQuestionIndex] === option && (
                    <div className="w-3 h-3 rounded-full bg-game-purple"></div>
                  )}
                </div>
                <span className="flex-1">{option}</span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    );
  };

  const handleAnswerMatching = (selectedOption) => {
    const pairs = mission.content.pairs || [];
    const currentPair = pairs[currentQuestionIndex];
    
    setAnswers({
      ...answers,
      [currentQuestionIndex]: selectedOption
    });

    if (selectedOption === currentPair.right) {
      const newCorrect = correctAnswers + 1;
      setCorrectAnswers(newCorrect);
      setMatchedOptions([...matchedOptions, selectedOption]);
      
      setIsAttacking(true);
      const newMonsterHealth = Math.max(0, monsterHealth - (100 / pairs.length));
      setMonsterHealth(newMonsterHealth);
      
      setTimeout(() => setIsAttacking(false), 600);

      if (currentQuestionIndex === pairs.length - 1) {
         const successRate = (newCorrect / pairs.length) * 100;
         if (successRate >= 70) {
            setTimeout(() => {
               setShowVictory(true);
               handleMissionComplete(true);
            }, 1000);
         } else {
            setTimeout(() => {
               setShowDefeat(true);
               handleMissionComplete(false);
            }, 1000);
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
      toast.error('Wrong match! You took damage!');
      
      if (newPlayerHealth === 0) {
        setShowDefeat(true);
        setTimeout(() => {
           handleMissionComplete(false);
        }, 2000);
      } else {
         if (currentQuestionIndex === pairs.length - 1) {
             const successRate = (correctAnswers / pairs.length) * 100;
             if (successRate >= 70) {
                setTimeout(() => {
                   setShowVictory(true);
                   handleMissionComplete(true);
                }, 1000);
             } else {
                setTimeout(() => {
                   setShowDefeat(true);
                   handleMissionComplete(false);
                }, 1000);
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
    const pairs = mission.content.pairs || [];
    const currentPair = pairs[currentQuestionIndex];
    
    if (!currentPair) return null;

    // Filter out options that have already been correctly matched
    const availableOptions = pairs
      .map(p => p.right)
      .filter(opt => !matchedOptions.includes(opt))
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
                      ? 'bg-game-purple'
                      : answers[idx]
                      ? 'bg-green-500'
                      : 'bg-gray-600'
                  }`}
                />
              ))}
            </div>
          </div>
          <div className="w-full bg-white/10 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-game-purple to-game-pink h-2 rounded-full transition-all"
              style={{ width: `${((currentQuestionIndex + 1) / pairs.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="bg-white/5 p-8 rounded-lg border-2 border-white/10 text-center">
          <p className="text-gray-400 text-sm mb-4">Find the match for:</p>
          <h3 className="text-3xl font-bold text-game-cyan mb-8">{currentPair.left}</h3>
          
          <div className="max-w-md mx-auto">
            <select
              value=""
              onChange={(e) => handleAnswerMatching(e.target.value)}
              disabled={answers[currentQuestionIndex]}
              className="w-full p-4 bg-game-darker border-2 border-white/10 rounded-lg focus:outline-none focus:border-game-purple text-white transition-colors appearance-none cursor-pointer hover:border-game-purple/50 text-lg"
            >
              <option value="" className="bg-game-darker text-gray-400">Select matching description...</option>
              {availableOptions.map((option, i) => (
                <option key={i} value={option} className="bg-game-darker text-white py-2">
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
    setSubmitting(true);
    
    // Simulate running tests
    setTimeout(() => {
      setIsAttacking(true);
      setMonsterHealth(0);
      setTimeout(() => {
        setIsAttacking(false);
        setShowVictory(true);
        handleMissionComplete(true);
      }, 1000);
    }, 1500);
  };

  const renderCodingContent = () => {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3 mb-4">
          <Code className="w-6 h-6 text-game-cyan" />
          <h2 className="text-2xl font-bold">Coding Challenge</h2>
        </div>
        
        <div className="bg-white/5 p-4 rounded-lg border-l-4 border-game-cyan mb-6">
          <h3 className="font-bold text-lg mb-2 text-white">Task:</h3>
          <p className="text-gray-300">{mission.content.prompt}</p>
        </div>

        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-game-cyan to-game-purple rounded-xl opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative bg-[#1e1e1e] p-4 rounded-xl shadow-2xl border border-white/10">
            <div className="flex items-center justify-between mb-2 border-b border-white/10 pb-2">
              <span className="text-xs text-gray-500 font-mono">Component.jsx</span>
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/20"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500/20"></div>
                <div className="w-3 h-3 rounded-full bg-green-500/20"></div>
              </div>
            </div>
            <textarea
              value={answers[0] || mission.content.starterCode}
              onChange={(e) => setAnswers({...answers, 0: e.target.value})}
              className="w-full h-64 bg-black/50 focus:outline-none text-green-400 font-mono text-sm resize-none leading-relaxed p-4 rounded-lg"
              spellCheck="false"
            />
          </div>
        </div>

        <div className="space-y-2">
          <h4 className="font-bold text-sm text-gray-400 uppercase tracking-wider">Test Cases:</h4>
          <div className="space-y-2">
            {mission.content.testCases?.map((test, idx) => (
              <div key={idx} className="flex items-center gap-2 text-sm text-gray-400">
                <div className={`w-4 h-4 rounded-full border-2 ${submitting ? 'bg-green-500 border-green-500' : 'border-gray-600'}`}></div>
                {test}
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={handleSubmitCoding}
          disabled={submitting}
          className="w-full px-8 py-4 bg-gradient-to-r from-game-cyan to-game-blue-600 rounded-lg font-bold hover:shadow-lg hover:shadow-game-cyan/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-4"
        >
          {submitting ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
              Running Tests...
            </>
          ) : (
            <>
              <Code className="w-5 h-5" />
              Run Code & Submit
            </>
          )}
        </button>
      </div>
    );
  };

  const handleSubmitWriting = () => {
    setSubmitting(true);
    
    // Simulate submission and evaluation
    setTimeout(() => {
      setIsAttacking(true);
      setMonsterHealth(0);
      setTimeout(() => {
        setIsAttacking(false);
        setShowVictory(true);
        handleMissionComplete(true);
      }, 1000);
    }, 1000);
  };

  const renderWritingContent = () => {
    const answerText = answers[0] || '';
    const wordCount = answerText.trim().split(/\s+/).filter(w => w.length > 0).length;
    const minWords = mission.content.minWords || 50;
    const progress = Math.min(100, (wordCount / minWords) * 100);

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3 mb-4">
          <PenTool className="w-6 h-6 text-game-cyan" />
          <h2 className="text-2xl font-bold">Essay Challenge</h2>
        </div>

        <div className="bg-white/5 p-6 rounded-xl border border-white/10">
          <h3 className="text-lg font-semibold mb-2 text-game-gold">Topic:</h3>
          <p className="text-gray-300 leading-relaxed">{mission.content.prompt}</p>
        </div>

        <div className="relative">
          <textarea
            value={answerText}
            onChange={(e) => setAnswers({...answers, 0: e.target.value})}
            className="w-full h-64 bg-black p-6 rounded-xl border border-white/10 focus:border-game-purple focus:outline-none text-gray-200 leading-relaxed resize-none transition-colors placeholder-gray-600"
            placeholder="Type your explanation here..."
            spellCheck="false"
            style={{ backgroundColor: '#000000' }}
          />
          <div className="absolute bottom-4 right-4 text-sm text-gray-400 bg-black/80 px-3 py-1 rounded-lg border border-white/5">
            {wordCount} / {minWords} words
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className={wordCount >= minWords ? "text-green-400" : "text-gray-400"}>
              Minimum Requirement
            </span>
            <span className={wordCount >= minWords ? "text-green-400 font-bold" : "text-gray-400"}>
              {Math.round(progress)}%
            </span>
          </div>
          <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-500 ${wordCount >= minWords ? "bg-green-500" : "bg-game-purple"}`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <button
          onClick={handleSubmitWriting}
          disabled={submitting || wordCount < minWords}
          className="w-full px-6 py-4 bg-gradient-to-r from-game-cyan to-game-purple rounded-lg font-semibold hover:shadow-lg hover:shadow-game-cyan/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {submitting ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
              Submitting...
            </>
          ) : (
            <>
              <PenTool className="w-5 h-5" />
              Submit Essay
            </>
          )}
        </button>
      </div>
    );
  };

  const renderMissionContent = () => {
    if (!mission) return null;

    if (mission.type === 'reading') {
      return readingComplete ? (
        <div className="text-center py-12">
          <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-green-400 mb-2">Reading Complete!</h3>
          <p className="text-gray-400">Returning to missions...</p>
        </div>
      ) : renderReadingContent();
    }

    if (mission.type === 'mcq') {
      return renderMCQContent();
    }

    if (mission.type === 'matching') {
      return renderMatchingContent();
    }

    if (mission.type === 'coding') {
      return renderCodingContent();
    }

    if (mission.type === 'writing') {
      return renderWritingContent();
    }

    return (
      <div className="text-center py-12">
        <p className="text-gray-400">Mission type: {mission.type}</p>
        <p className="text-sm text-gray-500 mt-2">Full implementation coming soon...</p>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-game-purple"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-game-darker pb-20">
      <div className="p-4 pt-6 md:p-6 md:pt-8 lg:p-8 max-w-7xl mx-auto">
        <button
          onClick={() => navigate(`/dashboard/missions/${mission?.skillId}`)}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Missions
        </button>

        <div className="space-y-6">
          {/* Mission Title - Not Sticky, Can Scroll */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="game-card p-3 md:p-4 rounded-xl shadow-lg"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-xl md:text-2xl font-bold">{mission?.title}</h1>
                <p className="text-gray-400 text-xs md:text-sm">{mission?.description}</p>
              </div>
              <div className="flex items-center gap-2 md:gap-4 flex-wrap">
                <div className="flex items-center gap-1 md:gap-2 px-3 md:px-4 py-1.5 md:py-2 bg-game-gold/20 rounded-lg">
                  <Zap className="w-4 h-4 md:w-5 md:h-5 text-game-gold" />
                  <span className="font-bold text-game-gold text-sm md:text-base">+{mission?.xpReward} XP</span>
                </div>
                <div className="px-3 md:px-4 py-1.5 md:py-2 bg-purple-500/20 rounded-lg">
                  <span className="font-bold text-purple-400 uppercase text-xs md:text-sm">{mission?.type}</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Battle Arena - Sticky */}
          <div className="sticky top-2 md:top-6 z-40 bg-game-darker/95 backdrop-blur-sm py-2 -my-2">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="shadow-lg rounded-xl overflow-hidden"
            >
              <BattleArena
                monster={mission?.monster}
                playerHealth={playerHealth}
                monsterHealth={monsterHealth}
                isAttacking={isAttacking}
                monsterAttack={monsterAttack}
                showVictory={showVictory}
                showDefeat={showDefeat}
              />
            </motion.div>
          </div>

          {/* Scrollable Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="game-card p-4 md:p-6 lg:p-8 rounded-xl relative z-30"
          >
            {renderMissionContent()}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default MissionPlay;
