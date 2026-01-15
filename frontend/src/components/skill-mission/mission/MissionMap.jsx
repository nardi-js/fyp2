import { motion } from "framer-motion";
import { Trophy, Skull, MapPin } from "lucide-react";
import { useState } from "react";
import CharacterAvatar from "../../user-personalization/CharacterAvatar";

const MissionMap = ({
  missions = [],
  currentMissionIndex = 0,
  userCharacter,
  bossData,
  onMissionClick,
  onMissionDoubleClick,
  selectedMissionIndex = null,
}) => {
  // Calculate positions for missions in a path
  const pathPoints = missions.map((mission, index) => {
    const totalMissions = missions.length;
    // Increase spacing for better visibility and scrolling
    const segmentHeight = totalMissions > 6 ? 12 : 80 / (totalMissions + 1);

    // Zigzag pattern for more interesting path
    const isEven = index % 2 === 0;
    const x = isEven ? 30 : 70; // Alternate between left and right
    const y = 10 + index * segmentHeight;

    return { x, y, mission, index };
  });

  // Boss position at the end
  const bossPoint = {
    x: 50,
    y: pathPoints.length > 0 ? pathPoints[pathPoints.length - 1].y + 15 : 95,
  };

  // Calculate total content height based on number of missions
  const contentHeight =
    missions.length > 6 ? `${missions.length * 120 + 200}px` : "100%";

  return (
    <div
      className="relative w-full bg-gradient-to-b from-sky-200 via-blue-100 to-cyan-100 rounded-xl"
      style={{ minHeight: contentHeight, height: "100%" }}
    >
      {/* Floating Islands Background */}
      <div
        className="absolute inset-0 opacity-50"
        style={{
          backgroundImage: "url('/picture/Background1.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center top",
          backgroundRepeat: "no-repeat",
        }}
      />

      {/* Sky gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-sky-300/40 via-transparent to-cyan-200/40" />

      {/* Floating clouds decorations */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          className="absolute top-10 left-10 w-32 h-20 bg-white/60 rounded-full blur-xl"
          animate={{ x: [0, 30, 0], y: [0, -10, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute top-40 right-20 w-40 h-24 bg-white/50 rounded-full blur-xl"
          animate={{ x: [0, -20, 0], y: [0, 10, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-32 left-1/4 w-28 h-16 bg-white/40 rounded-full blur-xl"
          animate={{ x: [0, 15, 0], y: [0, -5, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      {/* SVG for paths - adjusted viewBox for scrollable content */}
      <svg
        className="absolute inset-0 w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMin meet"
        style={{
          zIndex: 1,
          height: contentHeight === "100%" ? "100%" : contentHeight,
        }}
      >
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="1.5" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="pathGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#ec4899" />
          </linearGradient>
        </defs>

        {/* Draw curved path connecting missions */}
        {pathPoints.map((point, index) => {
          if (index < pathPoints.length - 1) {
            const nextPoint = pathPoints[index + 1];

            // Calculate curve control points for smooth curved path
            const startX = point.x;
            const startY = point.y;
            const endX = nextPoint.x;
            const endY = nextPoint.y;

            // Create a smooth S-curve with more pronounced curve
            const midX = (startX + endX) / 2;
            const midY = (startY + endY) / 2;

            // Control points for bezier curve - creates smooth flowing path
            const controlX1 = startX + (endX - startX) * 0.2;
            const controlY1 = startY + (endY - startY) * 0.3;
            const controlX2 = startX + (endX - startX) * 0.8;
            const controlY2 = startY + (endY - startY) * 0.7;

            const pathData = `M ${startX} ${startY} C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${endX} ${endY}`;

            const isActivePath =
              index < currentMissionIndex ||
              (index === currentMissionIndex &&
                selectedMissionIndex !== null &&
                selectedMissionIndex <= currentMissionIndex);

            return (
              <motion.path
                key={`path-${index}`}
                d={pathData}
                stroke={isActivePath ? "url(#pathGradient)" : "#cbd5e1"}
                strokeWidth="0.8"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={isActivePath ? "0" : "2,2"}
                filter={isActivePath ? "url(#glow)" : "none"}
                opacity={isActivePath ? 1 : 0.5}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              />
            );
          }
          return null;
        })}

        {/* Curved path to boss */}
        {pathPoints.length > 0 &&
          (() => {
            const lastPoint = pathPoints[pathPoints.length - 1];
            const startX = lastPoint.x;
            const startY = lastPoint.y;
            const endX = bossPoint.x;
            const endY = bossPoint.y;

            // Create smooth curve to boss
            const controlX1 = startX + (endX - startX) * 0.3;
            const controlY1 = startY + (endY - startY) * 0.4;
            const controlX2 = startX + (endX - startX) * 0.7;
            const controlY2 = startY + (endY - startY) * 0.6;

            const pathData = `M ${startX} ${startY} C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${endX} ${endY}`;

            const isActiveBossPath = currentMissionIndex >= missions.length;

            return (
              <motion.path
                d={pathData}
                stroke={isActiveBossPath ? "#ef4444" : "#cbd5e1"}
                strokeWidth="1"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={isActiveBossPath ? "0" : "2,2"}
                filter={isActiveBossPath ? "url(#glow)" : "none"}
                opacity={isActiveBossPath ? 1 : 0.5}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.5, delay: pathPoints.length * 0.1 }}
              />
            );
          })()}
      </svg>

      {/* Mission nodes */}
      {pathPoints.map((point) => {
        const isCompleted = point.index < currentMissionIndex;
        const isCurrent = point.index === currentMissionIndex;
        const isLocked = point.index > currentMissionIndex;
        const isSelected = selectedMissionIndex === point.index;
        const isClickable = !isLocked || isCompleted || isCurrent;

        return (
          <motion.div
            key={point.mission._id}
            className="absolute cursor-pointer group"
            style={{
              left: `${point.x}%`,
              top: `${point.y}%`,
              transform: "translate(-50%, -50%)",
              zIndex: isCurrent ? 20 : isSelected ? 18 : 10,
            }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: point.index * 0.1 }}
            onClick={() =>
              isClickable && onMissionClick?.(point.index, point.mission)
            }
            onDoubleClick={() =>
              isClickable && onMissionDoubleClick?.(point.index, point.mission)
            }
          >
            <div className="relative">
              {/* Mission node */}
              <motion.div
                className={`w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold shadow-xl transition-all ${
                  isCompleted
                    ? "bg-gradient-to-br from-green-400 to-green-600 text-white hover:shadow-green-400/50"
                    : isSelected
                    ? "bg-gradient-to-br from-blue-500 to-purple-600 text-white ring-4 ring-blue-400 ring-offset-2"
                    : isCurrent
                    ? "bg-gradient-to-br from-purple-500 to-pink-600 text-white ring-4 ring-purple-300 ring-offset-2"
                    : isLocked
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-gradient-to-br from-yellow-400 to-orange-500 text-white hover:shadow-yellow-400/50"
                } ${isClickable ? "hover:scale-110" : ""}`}
                animate={
                  isCurrent || isSelected
                    ? {
                        scale: [1, 1.08, 1],
                        boxShadow: [
                          "0 4px 6px rgba(0,0,0,0.1)",
                          "0 10px 20px rgba(139,92,246,0.4)",
                          "0 4px 6px rgba(0,0,0,0.1)",
                        ],
                      }
                    : {}
                }
                transition={{
                  duration: 2,
                  repeat: isSelected || isCurrent ? Infinity : 0,
                  ease: "easeInOut",
                }}
                whileHover={isClickable ? { scale: 1.15 } : {}}
              >
                {isCompleted ? "✓" : isLocked ? "🔒" : point.index + 1}
              </motion.div>

              {/* Mission title tooltip - Enhanced with description */}
              <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                <div className="bg-white/95 backdrop-blur-sm px-4 py-3 rounded-lg shadow-xl border-2 border-purple-200 min-w-[220px] max-w-[280px]">
                  {/* Arrow pointer */}
                  <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white/95 border-l-2 border-t-2 border-purple-200 rotate-45" />

                  <p className="text-sm font-bold text-gray-800 mb-1">
                    {point.mission.title}
                  </p>

                  {/* Mission Description */}
                  <p className="text-xs text-gray-600 mb-2 line-clamp-2">
                    {point.mission.description ||
                      (point.mission.type === "quiz"
                        ? "Complete the quiz to test your knowledge and progress further"
                        : "Battle through challenges to advance your journey")}
                  </p>

                  {/* Status and Rewards */}
                  <div className="flex items-center justify-between mb-2 pb-2 border-b border-gray-200">
                    <span className="text-xs font-medium text-gray-700">
                      {isLocked
                        ? "🔒 Locked"
                        : isCompleted
                        ? "✓ Completed"
                        : isCurrent
                        ? "▶ Current"
                        : "📍 Available"}
                    </span>
                    <span className="text-xs font-bold text-yellow-600">
                      +{point.mission.xpReward || 100} XP
                    </span>
                  </div>

                  {/* Mission Type */}
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs text-gray-500">Type:</span>
                    <span className="text-xs font-medium text-purple-600">
                      {point.mission.type === "quiz"
                        ? "📝 Quiz Challenge"
                        : "⚔️ Battle"}
                    </span>
                  </div>

                  {/* Difficulty */}
                  {point.mission.difficulty && (
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs text-gray-500">Difficulty:</span>
                      <span
                        className={`text-xs font-medium ${
                          point.mission.difficulty === "easy"
                            ? "text-green-600"
                            : point.mission.difficulty === "medium"
                            ? "text-yellow-600"
                            : "text-red-600"
                        }`}
                      >
                        {point.mission.difficulty === "easy"
                          ? "⭐ Easy"
                          : point.mission.difficulty === "medium"
                          ? "⭐⭐ Medium"
                          : "⭐⭐⭐ Hard"}
                      </span>
                    </div>
                  )}

                  {/* Action hint */}
                  {isClickable && (
                    <p className="text-xs text-purple-600 mt-2 font-semibold text-center bg-purple-50 py-1 rounded">
                      Click to preview • Double-click to play
                    </p>
                  )}
                </div>
              </div>

              {/* Hero character - show on selected mission or current mission */}
              {((selectedMissionIndex !== null &&
                point.index === selectedMissionIndex) ||
                (selectedMissionIndex === null && isCurrent)) &&
                userCharacter && (
                  <motion.div
                    className="absolute -top-16 left-1/2 -translate-x-1/2"
                    initial={{ y: -20, opacity: 0, scale: 0.8 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    exit={{ y: -20, opacity: 0, scale: 0.8 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    key={`character-${point.index}`}
                  >
                    <div className="relative">
                      <motion.div
                        animate={{ y: [0, -5, 0] }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                      >
                        <MapPin className="w-6 h-6 text-purple-500 absolute -bottom-6 left-1/2 -translate-x-1/2" />
                        <CharacterAvatar
                          character={userCharacter}
                          size="xs"
                          className="ring-2 ring-purple-400 ring-offset-2 shadow-lg"
                        />
                      </motion.div>
                    </div>
                  </motion.div>
                )}
            </div>
          </motion.div>
        );
      })}

      {/* Boss at the end */}
      <motion.div
        className="absolute"
        style={{
          left: `${bossPoint.x}%`,
          top: `${bossPoint.y}%`,
          transform: "translate(-50%, -50%)",
          zIndex: 30,
        }}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: pathPoints.length * 0.1 + 0.2 }}
      >
        <div className="relative">
          <motion.div
            className={`w-20 h-20 rounded-full flex items-center justify-center text-4xl shadow-2xl ${
              currentMissionIndex >= missions.length
                ? "bg-red-500 ring-4 ring-red-300 ring-offset-2"
                : "bg-gray-400"
            }`}
            animate={
              currentMissionIndex >= missions.length
                ? {
                    scale: [1, 1.05, 1],
                  }
                : {}
            }
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {bossData?.icon || "👹"}
          </motion.div>

          {/* Boss label */}
          <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 whitespace-nowrap">
            <div className="bg-red-500/90 backdrop-blur-sm px-4 py-1.5 rounded-lg shadow-md text-sm font-bold text-white flex items-center gap-2">
              <Skull className="w-4 h-4" />
              {bossData?.name || "Boss Battle"}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Progress indicator */}
      <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-lg shadow-lg z-40">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-500" />
          <span className="font-bold text-gray-700">
            Progress: {currentMissionIndex}/{missions.length}
          </span>
        </div>
      </div>
    </div>
  );
};

export default MissionMap;
