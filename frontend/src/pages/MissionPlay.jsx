import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Heart, Zap, Skull, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { useAuthStore } from '../store/authStore';

const MissionPlay = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);
  
  const [mission, setMission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [answer, setAnswer] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [monsterHealth, setMonsterHealth] = useState(100);
  const [showVictory, setShowVictory] = useState(false);

  useEffect(() => {
    fetchMission();
  }, [id]);

  const fetchMission = async () => {
    try {
      const { data } = await api.get(`/missions/${id}`);
      setMission(data.mission);
      
      if (data.mission.status === 'locked') {
        toast.error('This mission is locked');
        navigate(-1);
      }
      
      if (data.mission.status !== 'in_progress' && data.mission.status !== 'completed') {
        await api.post(`/missions/${id}/start`);
      }
    } catch (error) {
      console.error('Error fetching mission:', error);
      toast.error('Failed to load mission');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!answer) {
      toast.error('Please provide an answer');
      return;
    }

    setSubmitting(true);

    try {
      const { data } = await api.post(`/missions/${id}/submit`, { answer });
      setResult(data);

      if (data.success) {
        setMonsterHealth(0);
        setTimeout(() => {
          setShowVictory(true);
          updateUser({ xp: user.xp + data.xpEarned });
        }, 1000);
        
        setTimeout(() => {
          navigate(-1);
        }, 3000);
      } else {
        toast.error('Mission failed! Try again.');
        setTimeout(() => {
          navigate(-1);
        }, 2000);
      }
    } catch (error) {
      toast.error('Failed to submit answer');
    } finally {
      setSubmitting(false);
    }
  };

  const renderMissionContent = () => {
    if (!mission) return null;

    switch (mission.type) {
      case 'mcq':
        return (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold mb-6">{mission.content.question}</h2>
            <div className="space-y-3">
              {mission.content.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => setAnswer(option)}
                  className={`w-full p-4 rounded-lg text-left transition-all ${
                    answer === option
                      ? 'bg-gradient-to-r from-game-purple to-game-pink border-2 border-game-purple'
                      : 'bg-white/5 border-2 border-white/10 hover:border-game-purple/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      answer === option ? 'border-white bg-white' : 'border-gray-400'
                    }`}>
                      {answer === option && <div className="w-3 h-3 rounded-full bg-game-purple"></div>}
                    </div>
                    <span>{option}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        );

      case 'writing':
        return (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold mb-4">{mission.content.prompt}</h2>
            <p className="text-gray-400 text-sm mb-4">
              Minimum words: {mission.content.minWords || 50}
            </p>
            <textarea
              value={answer || ''}
              onChange={(e) => setAnswer(e.target.value)}
              className="w-full h-64 p-4 bg-white/5 border-2 border-white/10 rounded-lg focus:outline-none focus:border-game-purple transition-colors text-white resize-none"
              placeholder="Write your answer here..."
            />
            <p className="text-sm text-gray-400">
              Word count: {answer ? answer.trim().split(/\s+/).length : 0}
            </p>
          </div>
        );

      case 'matching':
        const pairs = mission.content.pairs || [];
        const [matchingAnswer, setMatchingAnswer] = useState(answer || {});
        
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold mb-6">Match the pairs</h2>
            <div className="space-y-4">
              {pairs.map((pair, index) => (
                <div key={index} className="game-card p-4 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="flex-1 font-semibold">{pair.left}</div>
                    <div className="text-gray-400">→</div>
                    <select
                      value={matchingAnswer[pair.left] || ''}
                      onChange={(e) => {
                        const newAnswer = { ...matchingAnswer, [pair.left]: e.target.value };
                        setMatchingAnswer(newAnswer);
                        setAnswer(newAnswer);
                      }}
                      className="flex-1 p-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-game-purple text-white"
                    >
                      <option value="">Select match...</option>
                      {pairs.map((p, i) => (
                        <option key={i} value={p.right}>{p.right}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      default:
        return <p>Unknown mission type</p>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-game-purple"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-game-darker relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-game-dark/50 to-transparent"></div>
      
      <div className="relative z-10 p-6 lg:p-8 max-w-6xl mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="game-card p-8 rounded-xl"
            >
              <div className="mb-6">
                <h1 className="text-3xl font-bold mb-2">{mission?.title}</h1>
                <p className="text-gray-400">{mission?.description}</p>
              </div>

              {renderMissionContent()}

              <div className="mt-8 flex gap-4">
                <button
                  onClick={handleSubmit}
                  disabled={submitting || !answer}
                  className="px-8 py-3 bg-gradient-to-r from-game-purple to-game-pink rounded-lg font-semibold hover:shadow-lg hover:shadow-game-purple/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Submitting...' : 'Submit Answer'}
                </button>
              </div>
            </motion.div>
          </div>

          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="game-card p-6 rounded-xl sticky top-6"
            >
              {mission?.monster && (
                <div className="text-center mb-6">
                  <motion.div
                    animate={{ 
                      y: [0, -10, 0],
                      rotate: monsterHealth === 0 ? 180 : 0
                    }}
                    transition={{ 
                      y: { repeat: Infinity, duration: 2 },
                      rotate: { duration: 0.5 }
                    }}
                    className="text-6xl mb-4"
                  >
                    {mission.monster.image}
                  </motion.div>
                  <h3 className="text-xl font-bold text-red-400 mb-2">{mission.monster.name}</h3>
                  <div className="flex items-center gap-2 justify-center text-sm text-gray-400 mb-4">
                    <Skull className="w-4 h-4" />
                    <span>{mission.monster.type}</span>
                  </div>
                  
                  <div className="mb-2">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-red-400">Monster HP</span>
                      <span className="text-red-400">{monsterHealth}%</span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-3">
                      <motion.div
                        initial={{ width: '100%' }}
                        animate={{ width: `${monsterHealth}%` }}
                        className="bg-gradient-to-r from-red-500 to-red-700 h-3 rounded-full transition-all"
                      ></motion.div>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Heart className="w-5 h-5 text-red-400" />
                    <span>Your HP</span>
                  </div>
                  <span className="font-bold">{user?.darah}/{user?.maxDarah}</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-game-gold" />
                    <span>Reward</span>
                  </div>
                  <span className="font-bold text-game-gold">+{mission?.xpReward} XP</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showVictory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1 }}
              >
                <CheckCircle className="w-32 h-32 text-green-400 mx-auto mb-6" />
              </motion.div>
              <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                Victory!
              </h2>
              <p className="text-2xl text-gray-300 mb-2">Monster Defeated!</p>
              <p className="text-xl text-game-gold">+{result?.xpEarned} XP</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MissionPlay;
