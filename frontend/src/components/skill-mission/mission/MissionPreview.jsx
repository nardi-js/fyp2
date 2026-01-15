import { motion } from "framer-motion";
import {
  Zap,
  Clock,
  Target,
  Play,
  CheckCircle,
  Lock,
  Award,
} from "lucide-react";

const MissionPreview = ({
  mission,
  onPlay,
  canPlay = true,
  status = "available",
}) => {
  if (!mission) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-gray-400">
          <Target className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg font-semibold">Select a mission to preview</p>
          <p className="text-sm mt-2">Click on a mission node in the map</p>
        </div>
      </div>
    );
  }

  const getStatusInfo = () => {
    switch (status) {
      case "completed":
        return {
          icon: <CheckCircle className="w-5 h-5 text-green-400" />,
          text: "Completed",
          color: "text-green-400",
          bgColor: "bg-green-500/20",
          borderColor: "border-green-500/30",
        };
      case "in_progress":
        return {
          icon: <Play className="w-5 h-5 text-blue-400" />,
          text: "In Progress",
          color: "text-blue-400",
          bgColor: "bg-blue-500/20",
          borderColor: "border-blue-500/30",
        };
      case "locked":
        return {
          icon: <Lock className="w-5 h-5 text-gray-400" />,
          text: "Locked",
          color: "text-gray-400",
          bgColor: "bg-gray-500/20",
          borderColor: "border-gray-500/30",
        };
      default:
        return {
          icon: <Target className="w-5 h-5 text-purple-400" />,
          text: "Available",
          color: "text-purple-400",
          bgColor: "bg-purple-500/20",
          borderColor: "border-purple-500/30",
        };
    }
  };

  const statusInfo = getStatusInfo();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="h-full flex flex-col"
    >
      {/* Header */}
      <div className="flex items-start gap-4 mb-6">
        <div
          className="w-16 h-16 rounded-xl flex items-center justify-center text-3xl shadow-lg"
          style={{ backgroundColor: `${mission.color || "#8b5cf6"}20` }}
        >
          {mission.icon || "📚"}
        </div>
        <div className="flex-1">
          <h2 className="text-2xl font-bold mb-2">{mission.title}</h2>
          <div
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${statusInfo.bgColor} border ${statusInfo.borderColor}`}
          >
            {statusInfo.icon}
            <span className={`text-sm font-semibold ${statusInfo.color}`}>
              {statusInfo.text}
            </span>
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="bg-white/5 p-4 rounded-lg border border-white/10 mb-4">
        <h3 className="font-semibold mb-2 text-sm text-gray-400">
          Description
        </h3>
        <p className="text-gray-300">
          {mission.description || "No description available"}
        </p>
      </div>

      {/* Mission Details */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-white/5 p-3 rounded-lg border border-white/10">
          <div className="flex items-center gap-2 mb-1">
            <Zap className="w-4 h-4 text-game-gold" />
            <span className="text-xs text-gray-400">XP Reward</span>
          </div>
          <p className="text-lg font-bold text-game-gold">
            {mission.xpReward || 0}
          </p>
        </div>
        <div className="bg-white/5 p-3 rounded-lg border border-white/10">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-4 h-4 text-game-cyan" />
            <span className="text-xs text-gray-400">Duration</span>
          </div>
          <p className="text-lg font-bold text-game-cyan">
            {mission.duration || 10} min
          </p>
        </div>
      </div>

      {/* Mission Type */}
      <div className="bg-purple-500/10 p-3 rounded-lg border border-purple-500/30 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-400">Mission Type</span>
            <p className="text-sm font-bold text-purple-400 uppercase mt-1">
              {mission.type || "General"}
            </p>
          </div>
          <div className="text-3xl">
            {mission.type === "mcq" && "❓"}
            {mission.type === "coding" && "💻"}
            {mission.type === "writing" && "✍️"}
            {mission.type === "reading" && "📖"}
            {mission.type === "matching" && "🔗"}
            {!mission.type && "📚"}
          </div>
        </div>
      </div>

      {/* Monster Info */}
      {mission.monster && (
        <div className="bg-red-500/10 p-4 rounded-lg border border-red-500/30 mb-4">
          <div className="flex items-center gap-3">
            <div className="text-4xl">{mission.monster.icon || "👹"}</div>
            <div className="flex-1">
              <h4 className="font-semibold text-red-300 mb-1">
                {mission.monster.name || "Monster"}
              </h4>
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-red-400" />
                <span className="text-xs text-gray-400">Boss Battle</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-auto pt-4 border-t border-white/10">
        {canPlay ? (
          <button
            onClick={onPlay}
            className="w-full px-6 py-3 bg-gradient-to-r from-game-purple to-game-pink rounded-lg font-semibold hover:shadow-lg hover:shadow-game-purple/50 transition-all flex items-center justify-center gap-2"
          >
            <Play className="w-5 h-5" />
            {status === "completed"
              ? "Play Again"
              : status === "in_progress"
              ? "Continue Mission"
              : "Start Mission"}
          </button>
        ) : (
          <div className="text-center py-3 bg-gray-500/20 rounded-lg border border-gray-500/30">
            <Lock className="w-5 h-5 mx-auto mb-2 text-gray-400" />
            <p className="text-sm text-gray-400">
              Complete previous missions to unlock
            </p>
          </div>
        )}
        <p className="text-xs text-center text-gray-500 mt-3">
          💡 Tip: Double-click mission nodes on the map to start quickly
        </p>
      </div>
    </motion.div>
  );
};

export default MissionPreview;
