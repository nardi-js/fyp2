import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { missionService } from "../../services";
import { cacheManager } from "../../lib/cache";
import { useAuthStore } from "../../store/user-personalization/authStore";
import GamePanel from "../../components/skill-mission/mission/GamePanel";
import MissionMap from "../../components/skill-mission/mission/MissionMap";
import MissionPreview from "../../components/skill-mission/mission/MissionPreview";
import toast from "react-hot-toast";

const Missions = () => {
  const { skillId } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMissionIndex, setSelectedMissionIndex] = useState(null);
  const [selectedMission, setSelectedMission] = useState(null);

  useEffect(() => {
    fetchMissions();
  }, [skillId]);

  const fetchMissions = async () => {
    try {
      const cacheKey = `missions_${skillId}`;

      // Try cached data first
      const cached = cacheManager.get(cacheKey);
      if (cached) {
        setMissions(cached);
        setLoading(false);

        // Update in background
        const data = await missionService.getMissionsBySkillId(skillId);
        setMissions(data.missions);
        cacheManager.set(cacheKey, data.missions);
      } else {
        const data = await missionService.getMissionsBySkillId(skillId);
        setMissions(data.missions);
        cacheManager.set(cacheKey, data.missions);
        setLoading(false);
      }
    } catch (error) {
      toast.error("Failed to load missions");
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'border-green-500/50 bg-green-500/10';
      case 'available':
        return 'border-game-cyan/50 bg-game-cyan/10';
      case 'in_progress':
        return 'border-blue-500/50 bg-blue-500/10';
      case 'failed':
        return 'border-red-500/50 bg-red-500/10';
      default:
        return 'border-gray-500/50 bg-gray-500/10';
    }
  };

  const handleMissionClick = (index, mission) => {
    setSelectedMissionIndex(index);
    setSelectedMission(mission);
  };

  const handleMissionDoubleClick = (index, mission) => {
    const canPlay = mission.status !== "locked";
    if (canPlay) {
      navigate(`/dashboard/mission/${mission._id}`);
    } else {
      toast.error("This mission is locked. Complete previous missions first.");
    }
  };

  const handlePlayMission = () => {
    if (selectedMission) {
      navigate(`/dashboard/mission/${selectedMission._id}`);
    }
  };

  // Find current mission index (first non-completed mission)
  const currentMissionIndex = missions.findIndex(
    (m) => m.status !== "completed"
  );
  const actualCurrentIndex =
    currentMissionIndex >= 0 ? currentMissionIndex : missions.length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-cyan-50 pb-8">
      <div className="p-4 md:p-6 lg:p-8 max-w-[1800px] mx-auto">
        <Link
          to={`/dashboard/skills/${skillId}`}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Skill
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-blue-600 via-sky-500 to-blue-600 bg-clip-text text-transparent">
            Mission Map
          </h1>
          <p className="text-sm md:text-base text-gray-600">Complete missions to defeat monsters and earn XP</p>
        </motion.div>
            Mission Map
          </h1>
          <p className="text-sm md:text-base text-gray-600">
            Click to preview • Double-click to start mission
          </p>
        </motion.div>
>>>>>>> 89a9d5a66f9cb46eeacb223973e8d2a7a417b0ee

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
          <p className="text-gray-400 text-lg">No missions available</p>
        </div>
      )}
    </div>
  );
};

export default Missions;
