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
import LoadingSpinner from "../../components/shared/LoadingSpinner";

const SkillDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [skill, setSkill] = useState(() => cacheManager.get(`skill_${id}`));
  const [loading, setLoading] = useState(() => {
    const cached = cacheManager.get(`skill_${id}`);
    return !cached;
  });
  const [taking, setTaking] = useState(false);

  useEffect(() => {
    const cached = cacheManager.get(`skill_${id}`);
    if (cached) {
      setSkill(cached);
      setLoading(false);
    } else {
      setSkill(null);
      setLoading(true);
    }

    fetchSkill({ showLoader: !cached });
  }, [id]);

  const fetchSkill = async ({ showLoader = true } = {}) => {
    try {
      if (showLoader) {
        setLoading(true);
      }

      const data = await skillService.getSkillById(id);
      setSkill(data.skill);
      cacheManager.set(`skill_${id}`, data.skill);
    } catch (error) {
      toast.error("Failed to load skill");
    } finally {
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
      navigate(`/missions/${id}`);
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
    return <LoadingSpinner message="Loading skill..." />;
  }

  if (!skill) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-gray-400">Skill not found</p>
      </div>
    );
  }

  const displayTags = Array.isArray(skill.tags) && skill.tags.length > 0
    ? skill.tags
    : Array.isArray(skill.keywords)
    ? skill.keywords.slice(0, 10)
    : [];

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-5xl mx-auto">
      <button
        onClick={() => navigate("/skills")}
        className="flex items-center gap-2 text-slate-500 hover:text-slate-900 mb-6 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Skills
      </button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="game-card p-4 md:p-6 lg:p-8 rounded-2xl mb-6 relative overflow-hidden"
      >
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-teal-400 via-sky-400 to-indigo-400" />
        <div className="flex flex-col sm:flex-row items-start gap-4 md:gap-6 mb-6">
          <div
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center text-3xl sm:text-4xl flex-shrink-0 shadow-lg ring-1 ring-white/80"
            style={{
              background: `linear-gradient(135deg, ${skill.color}35, #ffffff)`,
            }}
          >
            {skill.icon}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl md:text-3xl font-bold mb-2 text-slate-900">
              {skill.title}
            </h1>
            <p className="text-sm md:text-base text-slate-600 mb-4">
              {skill.description}
            </p>
            {displayTags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {displayTags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs md:text-sm bg-slate-100 text-slate-700 border border-slate-200 rounded-full px-3 py-1"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
            <div className="flex flex-wrap gap-3 text-sm">
              <div className="flex items-center gap-2 bg-white/80 border border-slate-200 rounded-full px-3 py-1">
                <Clock className="w-4 h-4 text-sky-500" />
                <span>{skill.duration} minutes</span>
              </div>
              <div className="flex items-center gap-2 bg-white/80 border border-slate-200 rounded-full px-3 py-1">
                <Zap className="w-4 h-4 text-amber-500" />
                <span>{skill.xpReward} XP reward</span>
              </div>
              <div className="flex items-center gap-2 bg-white/80 border border-slate-200 rounded-full px-3 py-1">
                <Target className="w-4 h-4 text-indigo-500" />
                <span>{skill.missions?.length || 0} missions</span>
              </div>
            </div>
          </div>
        </div>

        {skill.progress > 0 && (
          <div className="mb-6">
            <div className="flex justify-between text-sm text-slate-500 mb-2">
              <span>Your Progress</span>
              <span>{Math.round(skill.progress)}%</span>
            </div>
            <div className="w-full bg-white/70 rounded-full h-3 border border-slate-200 overflow-hidden">
              <div
                className="bg-gradient-to-r from-teal-500 via-sky-500 to-indigo-500 h-3 rounded-full transition-all"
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
                        ? "bg-gradient-to-r from-teal-500 to-sky-500 opacity-50 cursor-not-allowed"
                        : "bg-gradient-to-r from-teal-500 to-sky-500 hover:shadow-lg hover:shadow-teal-300/60"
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
              to={`/missions/${id}`}
              className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-teal-500 to-sky-500 rounded-lg font-semibold hover:shadow-lg hover:shadow-teal-300/60 transition-all flex items-center justify-center gap-2 text-white"
            >
              <Target className="w-5 h-5" />
              Continue Missions
            </Link>
          )}
          {skill.isCompleted && (
            <>
            <div className="w-full sm:w-auto px-6 py-3 bg-emerald-500/15 border border-emerald-500/30 rounded-lg font-semibold flex items-center justify-center gap-2 text-emerald-600">
              <CheckCircle className="w-5 h-5" />
              Completed
            </div>
              <Link
                to={`/missions/${id}`}
                className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-teal-500 to-sky-500 rounded-lg font-semibold hover:shadow-lg hover:shadow-teal-300/60 transition-all flex items-center justify-center gap-2 text-white"
              >
                <Play className="w-5 h-5" />
                Retake Skill
              </Link>
            </>
          )}
        </div>
      </motion.div>

      {/* Mission Preview Section */}
      {skill.missions && skill.missions.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="game-card p-6 rounded-2xl mb-6 relative overflow-hidden"
        >
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-violet-400 via-sky-400 to-teal-400" />
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="w-5 h-5 text-violet-500" />
            <h2 className="text-lg md:text-xl font-bold">Mission Overview</h2>
          </div>
          <div className="space-y-3">
            {skill.missions.slice(0, 5).map((mission, index) => (
              <div
                key={mission._id || index}
                className="p-4 bg-white/80 rounded-xl border border-slate-200 hover:border-sky-200 hover:shadow-md hover:shadow-sky-100 transition-all"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shadow-sm ${
                      mission.status === "completed"
                        ? "bg-emerald-100 text-emerald-600"
                        : mission.status === "in_progress"
                        ? "bg-sky-100 text-sky-600"
                        : mission.status === "locked"
                        ? "bg-slate-200 text-slate-500"
                        : "bg-teal-100 text-teal-600"
                    }`}
                  >
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="font-semibold text-sm md:text-base text-slate-900">
                        {mission.title}
                      </h3>
                      {mission.status === "completed" && (
                        <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      )}
                      {mission.status === "locked" && (
                        <Lock className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-xs md:text-sm text-slate-600 mb-2">
                      {mission.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span
                        className={`px-2 py-1 rounded ${
                          mission.type === "mcq"
                            ? "bg-blue-100 text-blue-600"
                            : mission.type === "writing"
                            ? "bg-violet-100 text-violet-600"
                            : mission.type === "matching"
                            ? "bg-emerald-100 text-emerald-600"
                            : mission.type === "video"
                            ? "bg-cyan-100 text-cyan-600"
                            : mission.type === "pdf"
                            ? "bg-indigo-100 text-indigo-600"
                            : mission.type === "coding"
                            ? "bg-amber-100 text-amber-600"
                            : mission.type === "final_boss"
                            ? "bg-rose-100 text-rose-600"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {mission.type === "final_boss"
                          ? "FINAL BOSS"
                          : mission.type?.toUpperCase() || "QUEST"}
                      </span>
                      <div className="flex items-center gap-1 text-amber-600">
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

      {Array.isArray(skill.sources) && skill.sources.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="game-card p-6 rounded-2xl mb-6 border border-slate-200/70 bg-white/80 backdrop-blur-sm shadow-[0_12px_30px_-20px_rgba(15,23,42,0.35)]"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">
              📚
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-bold">Sources</h2>
              <p className="text-xs md:text-sm text-slate-500">
                References used to build this skill.
              </p>
            </div>
          </div>
          <div className="space-y-2">
            {skill.sources.map((source, index) => (
              <a
                key={`${source}-${index}`}
                href={source}
                target="_blank"
                rel="noreferrer"
                className="block text-sm text-sky-700 hover:text-sky-900 underline break-words"
              >
                {source}
              </a>
            ))}
          </div>
        </motion.div>
      )}

      {skill.prerequisites?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="game-card p-6 rounded-2xl mb-6 border border-slate-200/70 bg-white/80 backdrop-blur-sm shadow-[0_12px_30px_-20px_rgba(15,23,42,0.35)]"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-bold">Prerequisites</h2>
              <p className="text-xs md:text-sm text-slate-500">
                Unlock these skills before continuing.
              </p>
            </div>
          </div>
          <div className="space-y-3">
            {skill.prerequisites.map((prereq) => (
              <Link
                key={prereq._id}
                to={`/skills/${prereq._id}`}
                className={`group relative block p-4 rounded-xl transition-all border overflow-hidden ${
                  prereq.isCompleted
                    ? "bg-emerald-50 border-emerald-200/70 hover:bg-emerald-100/60"
                    : "bg-white border-slate-200/70 hover:bg-slate-50"
                }`}
              >
                <span
                  className={`absolute left-0 top-0 h-full w-1 ${
                    prereq.isCompleted ? "bg-emerald-400" : "bg-amber-300"
                  }`}
                  aria-hidden="true"
                />
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl bg-white/80 rounded-lg p-2 shadow-sm">
                      {prereq.icon}
                    </span>
                    <div>
                      <h3 className="font-semibold">{prereq.title}</h3>
                      <p className="text-sm text-slate-500">{prereq.category}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        prereq.isCompleted
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {prereq.isCompleted ? "Unlocked" : "Locked"}
                    </span>
                    {prereq.isCompleted ? (
                      <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                    ) : (
                      <Lock className="w-5 h-5 text-amber-500 flex-shrink-0" />
                    )}
                  </div>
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
          className="game-card p-6 rounded-2xl border border-slate-200/70 bg-white/80 backdrop-blur-sm shadow-[0_12px_30px_-20px_rgba(15,23,42,0.35)]"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-lg bg-sky-100 text-sky-600 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-bold">Related Skills</h2>
              <p className="text-xs md:text-sm text-slate-500">
                Expand your path with these matches.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {skill.relatedSkills.map((related) => (
              <Link
                key={related._id}
                to={`/skills/${related._id}`}
                className="group relative block p-4 bg-white rounded-xl hover:bg-slate-50 transition-all border border-slate-200/70 shadow-sm hover:shadow-md"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl bg-slate-50 rounded-lg p-2 shadow-sm">
                    {related.icon}
                  </span>
                  <div>
                    <h3 className="font-semibold">{related.title}</h3>
                    <p className="text-sm text-slate-500">{related.category}</p>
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
