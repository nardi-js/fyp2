import { useEffect, useState } from "react";
import { useParams, Link, useNavigate, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, X } from "lucide-react";
import { missionService } from "../../services";
import { cacheManager } from "../../lib/cache";
import { useAuthStore } from "../../store/user-personalization/authStore";
import GamePanel from "../../components/skill-mission/mission/GamePanel";
import MissionMap from "../../components/skill-mission/mission/MissionMap";
import MissionPreview from "../../components/skill-mission/mission/MissionPreview";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import toast from "react-hot-toast";

const Missions = () => {
  const { skillId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const [missions, setMissions] = useState(() => {
    const cached = cacheManager.get(`missions_${skillId}`);
    return cached || [];
  });
  const [loading, setLoading] = useState(() => {
    const cached = cacheManager.get(`missions_${skillId}`);
    return !cached;
  });
  const [selectedMissionIndex, setSelectedMissionIndex] = useState(null);
  const [selectedMission, setSelectedMission] = useState(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  useEffect(() => {
    const cacheKey = `missions_${skillId}`;
    const cached = cacheManager.get(cacheKey);
    if (cached) {
      setMissions(cached);
      setLoading(false);
    } else {
      setMissions([]);
      setLoading(true);
    }

    fetchMissions({ showLoader: !cached });
  }, [skillId, location.state?.refresh]);

  const fetchMissions = async ({ showLoader = true } = {}) => {
    try {
      const cacheKey = `missions_${skillId}`;

      if (showLoader) {
        setLoading(true);
      }

      const data = await missionService.getMissionsBySkillId(skillId);
      setMissions(data.missions);
      cacheManager.set(cacheKey, data.missions);
      if (selectedMissionIndex !== null) {
        const nextMission =
          data.missions[selectedMissionIndex] ||
          data.missions.find((m) => m._id === selectedMission?._id) ||
          null;
        setSelectedMission(nextMission);
      }
    } catch (error) {
      toast.error("Failed to load missions");
    } finally {
      if (showLoader) {
        setLoading(false);
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'border-green-500/50 bg-green-500/10';
      case 'available':
        return 'border-teal-400/50 bg-teal-500/10';
      case 'in_progress':
        return 'border-sky-400/50 bg-sky-500/10';
      case 'failed':
        return 'border-rose-500/50 bg-rose-500/10';
      default:
        return 'border-slate-300/50 bg-slate-400/10';
    }
  };

  const handleMissionClick = (index, mission) => {
    setSelectedMissionIndex(index);
    setSelectedMission(mission);
    setIsSheetOpen(true);
  };

  const handleMissionDoubleClick = (index, mission) => {
    const canPlay = mission.status !== "locked";
    if (canPlay) {
      navigate(`/mission/${mission._id}`);
    } else {
      toast.error("This mission is locked. Complete previous missions first.");
    }
  };

  const handlePlayMission = () => {
    if (selectedMission) {
      navigate(`/mission/${selectedMission._id}`);
    }
  };

  const handleCloseSheet = () => {
    setIsSheetOpen(false);
  };

  // Find current mission index (first non-completed mission)
  const currentMissionIndex = missions.findIndex(
    (m) => m.status !== "completed"
  );
  const actualCurrentIndex =
    currentMissionIndex >= 0 ? currentMissionIndex : missions.length;

  if (loading) {
    return <LoadingSpinner message="Loading missions..." />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-slate-50 to-amber-50 pb-8">
      <div className="p-4 md:p-6 lg:p-8 max-w-[1800px] mx-auto">
        <Link
          to={`/skills/${skillId}`}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Skill
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-slate-900 via-teal-600 to-sky-600 bg-clip-text text-transparent">
            Mission Map
          </h1>
          <p className="text-sm md:text-base text-slate-600">
            Complete missions to defeat monsters and earn XP
          </p>
        </motion.div>

        {/* Interactive Mission Map with Preview */}
        <GamePanel
          leftPanel={
            <MissionMap
              missions={missions}
              currentMissionIndex={actualCurrentIndex}
              userCharacter={user?.character}
              selectedMissionIndex={selectedMissionIndex}
              bossData={{
                name: "Final Boss",
                icon: "👹",
              }}
              onMissionClick={handleMissionClick}
              onMissionDoubleClick={handleMissionDoubleClick}
            />
          }
          rightPanelClassName="hidden lg:block"
          rightPanel={
            <MissionPreview
              mission={selectedMission}
              onPlay={handlePlayMission}
              canPlay={selectedMission?.status !== "locked"}
              status={selectedMission?.status || "available"}
            />
          }
        />
      </div>

      {missions.length === 0 && (
        <div className="text-center py-12">
          <p className="text-slate-600 text-lg">No missions available</p>
        </div>
      )}

      <AnimatePresence>
        {isSheetOpen && selectedMission && (
          <motion.div
            className="fixed inset-0 z-50 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.button
              type="button"
              aria-label="Close mission preview"
              className="absolute inset-0 bg-slate-900/40"
              onClick={handleCloseSheet}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 260, damping: 30 }}
              className="absolute inset-x-0 bottom-0 bg-white rounded-t-2xl shadow-2xl p-5 max-h-[85vh] overflow-auto"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide">
                    Mission Preview
                  </p>
                  <h3 className="text-lg font-bold text-slate-900">
                    {selectedMission?.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={handleCloseSheet}
                  className="p-2 rounded-full border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <MissionPreview
                mission={selectedMission}
                onPlay={handlePlayMission}
                canPlay={selectedMission?.status !== "locked"}
                status={selectedMission?.status || "available"}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Missions;
