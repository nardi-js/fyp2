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
        <div className="text-center text-slate-500">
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
          icon: <Play className="w-5 h-5 text-sky-500" />,
          text: "In Progress",
          color: "text-sky-600",
          bgColor: "bg-sky-50",
          borderColor: "border-sky-200",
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
          icon: <Target className="w-5 h-5 text-teal-700" />,
          text: "Available",
          color: "text-teal-800",
          bgColor: "bg-teal-100",
          borderColor: "border-teal-300",
        };
    }
  };

  const statusInfo = getStatusInfo();

  const isFinalBoss = mission.type === "final_boss";
  const missionTypeLabel = isFinalBoss
    ? "FINAL BOSS"
    : mission.type?.toUpperCase() || "GENERAL";
  const monsterVisual = mission.monster?.image || mission.monster?.icon || "👹";
  const monsterIsImage =
    typeof monsterVisual === "string" &&
    /^(https?:|data:|blob:|\/)/.test(monsterVisual);
  const headerVisual = isFinalBoss ? monsterVisual : mission.icon || "📚";
  const headerIsImage = isFinalBoss && monsterIsImage;
  const headerBgColor = isFinalBoss
    ? "rgba(239, 68, 68, 0.15)"
    : `${mission.color || "#8b5cf6"}20`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="h-full flex flex-col"
    >
      {/* Header */}
      <div className="flex items-start gap-4 mb-4">
        <div
          className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl shadow-lg"
          style={{ backgroundColor: headerBgColor }}
        >
          {headerIsImage ? (
            <img
              src={headerVisual}
              alt={mission.monster?.name || mission.title}
              className="h-10 w-10 rounded-lg object-cover"
              loading="lazy"
              decoding="async"
            />
          ) : (
            headerVisual
          )}
        </div>
        <div className="flex-1">
          <h2 className="text-xl font-bold mb-2 text-slate-900">
            {mission.title}
          </h2>
          <div
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs ${statusInfo.bgColor} border ${statusInfo.borderColor}`}
          >
            <span className="text-sm">{statusInfo.icon}</span>
            <span className={`text-sm font-semibold ${statusInfo.color}`}>
              {statusInfo.text}
            </span>
          </div>
        </div>
      </div>

      {/* Description */}
        <div className="bg-white p-3 rounded-lg border border-slate-200 mb-3">
        <h3 className="font-semibold mb-2 text-sm text-slate-500">
          Description
        </h3>
        <p className="text-sm text-slate-700">
          {mission.description || "No description available"}
        </p>
      </div>

      {/* Mission Details */}
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div className="bg-white p-3 rounded-lg border border-slate-200">
          <div className="flex items-center gap-2 mb-1">
            <Zap className="w-4 h-4 text-amber-500" />
            <span className="text-xs text-slate-600">XP Reward</span>
          </div>
          <p className="text-base font-bold text-amber-700">
            {mission.xpReward || 0}
          </p>
        </div>
        <div className="bg-white p-3 rounded-lg border border-slate-200">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-4 h-4 text-sky-500" />
            <span className="text-xs text-slate-600">Duration</span>
          </div>
          <p className="text-base font-bold text-sky-700">
            {mission.duration || 10} min
          </p>
        </div>
      </div>

      {/* Mission Type */}
      <div
        className={`p-3 rounded-lg border mb-3 ${
          isFinalBoss
            ? "bg-red-100 border-red-300"
            : "bg-teal-100 border-teal-300"
        }`}
      >
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-600">Mission Type</span>
            <p
              className={`text-sm font-bold uppercase mt-1 ${
                isFinalBoss ? "text-red-700" : "text-teal-800"
              }`}
            >
              {missionTypeLabel}
            </p>
          </div>
          <div className="text-2xl">
            {mission.type === "mcq" && "❓"}
            {mission.type === "coding" && "💻"}
            {mission.type === "writing" && "✍️"}
            {mission.type === "reading" && "📖"}
            {mission.type === "video" && "🎬"}
            {mission.type === "pdf" && "📑"}
            {mission.type === "matching" && "🔗"}
            {mission.type === "final_boss" && "👹"}
            {!mission.type && "📚"}
          </div>
        </div>
      </div>

      {/* Monster Info */}
      {mission.monster && (
        <div className="bg-red-100/80 p-3 rounded-lg border border-red-300/60 mb-3">
          <div className="flex items-center gap-3">
            <div className="text-3xl">
              {monsterIsImage ? (
                <img
                  src={monsterVisual}
                  alt={mission.monster.name || "Boss"}
                  className="h-10 w-10 rounded-lg object-cover"
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                monsterVisual
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-semibold text-red-800 text-sm">
                  {mission.monster.name || "Monster"}
                </h4>
                {isFinalBoss && (
                  <span className="text-[10px] font-semibold uppercase bg-red-500/30 text-red-800 px-2 py-0.5 rounded-full">
                    Boss
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-red-600" />
                <span className="text-xs text-red-700">Boss Battle</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-auto pt-3 border-t border-slate-200">
        {canPlay ? (
          <button
            onClick={onPlay}
            className="w-full px-5 py-2.5 bg-gradient-to-r from-teal-500 to-sky-500 rounded-lg font-semibold text-white hover:shadow-lg hover:shadow-teal-300/60 transition-all flex items-center justify-center gap-2 text-sm"
          >
            <Play className="w-4 h-4" />
            {status === "completed"
              ? "Play Again"
              : status === "in_progress"
              ? "Continue Mission"
              : "Start Mission"}
          </button>
        ) : (
          <div className="text-center py-3 bg-slate-100 rounded-lg border border-slate-200">
            <Lock className="w-5 h-5 mx-auto mb-2 text-slate-400" />
            <p className="text-sm text-slate-500">
              Complete previous missions to unlock
            </p>
          </div>
        )}
        <p className="text-[11px] text-center text-slate-500 mt-2">
          💡 Tip: Double-click mission nodes on the map to start quickly
        </p>
      </div>
    </motion.div>
  );
};

export default MissionPreview;
