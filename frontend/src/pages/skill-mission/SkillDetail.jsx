import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Clock,
  Zap,
  Target,
  Play,
  CheckCircle,
  Lock,
  BookOpen,
  Skull,
} from "lucide-react";
import toast from "react-hot-toast";
import { skillService } from "../../services";
import { cacheManager } from "../../lib/cache";

const SkillDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [skill, setSkill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [taking, setTaking] = useState(false);

  useEffect(() => {
    fetchSkill();
  }, [id]);

  const fetchSkill = async () => {
    try {
      // Try cache first
      const cached = cacheManager.get(`skill_${id}`);
      if (cached) {
        setSkill(cached);
        setLoading(false);

        // Update in background
        const data = await skillService.getSkillById(id);
        setSkill(data.skill);
        cacheManager.set(`skill_${id}`, data.skill);
      } else {
        const data = await skillService.getSkillById(id);
        setSkill(data.skill);
        cacheManager.set(`skill_${id}`, data.skill);
        setLoading(false);
      }
    } catch (error) {
      toast.error("Failed to load skill");
      setLoading(false);
    }
  };

  const handleTakeSkill = async () => {
    if (taking) return; // Prevent double-click

    setTaking(true);
    try {
      // Optimistic navigation - navigate first, then handle errors
      toast.loading("Activating skill...");

      await skillService.takeSkill(id);

      // Clear relevant caches
      cacheManager.remove("skills");
      cacheManager.remove("dashboard");
      cacheManager.remove(`missions_${id}`);

      toast.dismiss();
      toast.success("Skill activated!");

      // Navigate immediately
      navigate(`/dashboard/missions/${id}`);
    } catch (error) {
      toast.dismiss();
      const message =
        error.response?.data?.message || "Failed to activate skill";
      toast.error(message, {
        duration: 5000,
        style: {
          maxWidth: "500px",
        },
      });
      setTaking(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-game-purple"></div>
      </div>
    );
  }

  if (!skill) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-gray-400">Skill not found</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-5xl mx-auto">
      <button
        onClick={() => navigate("/dashboard/skills")}
        className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Skills
      </button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="game-card p-4 md:p-6 lg:p-8 rounded-xl mb-6"
      >
        <div className="flex flex-col sm:flex-row items-start gap-4 md:gap-6 mb-6">
          <div
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl flex items-center justify-center text-3xl sm:text-4xl flex-shrink-0"
            style={{ backgroundColor: `${skill.color}20` }}
          >
            {skill.icon}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl md:text-3xl font-bold mb-2">
              {skill.title}
            </h1>
            <p className="text-sm md:text-base text-gray-400 mb-4">
              {skill.description}
            </p>
            <div className="flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-game-cyan" />
                <span>{skill.duration} minutes</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-game-gold" />
                <span>{skill.xpReward} XP reward</span>
              </div>
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-game-purple" />
                <span>{skill.missions?.length || 0} missions</span>
              </div>
            </div>
          </div>
        </div>

        {skill.progress > 0 && (
          <div className="mb-6">
            <div className="flex justify-between text-sm text-gray-400 mb-2">
              <span>Your Progress</span>
              <span>{Math.round(skill.progress)}%</span>
            </div>
            <div className="w-full bg-white/10 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-game-purple to-game-pink h-3 rounded-full transition-all"
                style={{ width: `${skill.progress}%` }}
              ></div>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
          {!skill.isActive &&
            !skill.isCompleted &&
            (() => {
              // Check if prerequisites are completed
              const hasIncompletePrereqs = skill.prerequisites?.some(
                (prereq) => !prereq.isCompleted
              );

              return (
                <>
                  <button
                    onClick={handleTakeSkill}
                    disabled={taking || hasIncompletePrereqs}
                    className={`w-full sm:w-auto px-6 py-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
                      hasIncompletePrereqs
                        ? "bg-gray-700 cursor-not-allowed opacity-60"
                        : taking
                        ? "bg-gradient-to-r from-game-purple to-game-pink opacity-50 cursor-not-allowed"
                        : "bg-gradient-to-r from-game-purple to-game-pink hover:shadow-lg hover:shadow-game-purple/50"
                    }`}
                  >
                    {hasIncompletePrereqs ? (
                      <>
                        <Lock className="w-5 h-5" />
                        Prerequisites Required
                      </>
                    ) : (
                      <>
                        <Play className="w-5 h-5" />
                        {taking ? "Activating..." : "Take Skill"}
                      </>
                    )}
                  </button>
                  {hasIncompletePrereqs && (
                    <p className="text-sm text-yellow-400 flex items-center gap-2 mt-2 sm:mt-0">
                      <Lock className="w-4 h-4" />
                      Complete prerequisites first
                    </p>
                  )}
                </>
              );
            })()}
          {skill.isActive && (
            <Link
              to={`/dashboard/missions/${id}`}
              className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-game-cyan to-game-purple rounded-lg font-semibold hover:shadow-lg hover:shadow-game-cyan/50 transition-all flex items-center justify-center gap-2"
            >
              <Target className="w-5 h-5" />
              Continue Missions
            </Link>
          )}
          {skill.isCompleted && (
            <div className="w-full sm:w-auto px-6 py-3 bg-green-500/20 border border-green-500/30 rounded-lg font-semibold flex items-center justify-center gap-2 text-green-400">
              <CheckCircle className="w-5 h-5" />
              Completed
            </div>
          )}
        </div>
      </motion.div>

      {/* Mission Preview Section */}
      {skill.missions && skill.missions.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="game-card p-6 rounded-xl mb-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="w-5 h-5 text-game-purple" />
            <h2 className="text-lg md:text-xl font-bold">Mission Overview</h2>
          </div>
          <div className="space-y-3">
            {skill.missions.slice(0, 5).map((mission, index) => (
              <div
                key={mission._id || index}
                className="p-4 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      mission.status === "completed"
                        ? "bg-green-500/20 text-green-400"
                        : mission.status === "in_progress"
                        ? "bg-purple-500/20 text-purple-400"
                        : mission.status === "locked"
                        ? "bg-gray-500/20 text-gray-400"
                        : "bg-cyan-500/20 text-cyan-400"
                    }`}
                  >
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="font-semibold text-sm md:text-base">
                        {mission.title}
                      </h3>
                      {mission.status === "completed" && (
                        <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                      )}
                      {mission.status === "locked" && (
                        <Lock className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-xs md:text-sm text-gray-400 mb-2">
                      {mission.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span
                        className={`px-2 py-1 rounded ${
                          mission.type === "mcq"
                            ? "bg-blue-500/20 text-blue-400"
                            : mission.type === "writing"
                            ? "bg-purple-500/20 text-purple-400"
                            : mission.type === "matching"
                            ? "bg-green-500/20 text-green-400"
                            : mission.type === "coding"
                            ? "bg-orange-500/20 text-orange-400"
                            : "bg-gray-500/20 text-gray-400"
                        }`}
                      >
                        {mission.type?.toUpperCase() || "QUEST"}
                      </span>
                      <div className="flex items-center gap-1 text-game-gold">
                        <Zap className="w-3 h-3" />
                        <span>+{mission.xpReward || 0} XP</span>
                      </div>
                      {mission.monster && (
                        <div className="flex items-center gap-1 text-red-400">
                          <Skull className="w-3 h-3" />
                          <span>{mission.monster.name}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {skill.missions.length > 5 && (
              <p className="text-center text-sm text-gray-400 pt-2">
                +{skill.missions.length - 5} more missions...
              </p>
            )}
          </div>
        </motion.div>
      )}

      {skill.prerequisites?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="game-card p-6 rounded-xl mb-6"
        >
          <h2 className="text-lg md:text-xl font-bold mb-4">Prerequisites</h2>
          <div className="space-y-3">
            {skill.prerequisites.map((prereq) => (
              <Link
                key={prereq._id}
                to={`/dashboard/skills/${prereq._id}`}
                className={`block p-4 rounded-lg transition-colors border ${
                  prereq.isCompleted
                    ? "bg-green-500/10 border-green-500/30 hover:bg-green-500/20"
                    : "bg-white/5 border-white/10 hover:bg-white/10"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{prereq.icon}</span>
                    <div>
                      <h3 className="font-semibold">{prereq.title}</h3>
                      <p className="text-sm text-gray-400">{prereq.category}</p>
                    </div>
                  </div>
                  {prereq.isCompleted ? (
                    <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                  ) : (
                    <Lock className="w-5 h-5 text-yellow-400 flex-shrink-0" />
                  )}
                </div>
              </Link>
            ))}
          </div>
        </motion.div>
      )}

      {skill.relatedSkills?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="game-card p-6 rounded-xl"
        >
          <h2 className="text-lg md:text-xl font-bold mb-4">Related Skills</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {skill.relatedSkills.map((related) => (
              <Link
                key={related._id}
                to={`/dashboard/skills/${related._id}`}
                className="block p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors border border-white/10"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{related.icon}</span>
                  <div>
                    <h3 className="font-semibold">{related.title}</h3>
                    <p className="text-sm text-gray-400">{related.category}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default SkillDetail;
