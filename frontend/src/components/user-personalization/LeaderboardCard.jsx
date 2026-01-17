import { motion } from "framer-motion";
import {
  Trophy,
  Medal,
  Crown,
  TrendingUp,
  Star,
  Award,
  Zap,
} from "lucide-react";
import CharacterAvatar from "./CharacterAvatar";

/**
 * LeaderboardCard Component
 * Displays a user's ranking on the leaderboard
 */
const LeaderboardCard = ({
  rank,
  userId,
  username,
  profileImage,
  character,
  level,
  totalXP,
  streak,
  completedMissionsCount,
  achievementCount,
  topAchievements = [],
  isCurrentUser = false,
  onClick,
}) => {
  // Medal colors for top 3
  const getMedalColor = (rank) => {
    switch (rank) {
      case 1:
        return "from-yellow-400 to-yellow-600"; // Gold
      case 2:
        return "from-gray-300 to-gray-500"; // Silver
      case 3:
        return "from-orange-400 to-orange-600"; // Bronze
      default:
        return "from-purple-400 to-purple-600";
    }
  };

  const getMedalIcon = (rank) => {
    switch (rank) {
      case 1:
        return <Crown className="w-6 h-6 text-yellow-300" />;
      case 2:
        return <Medal className="w-6 h-6 text-gray-300" />;
      case 3:
        return <Medal className="w-6 h-6 text-orange-300" />;
      default:
        return <Trophy className="w-5 h-5 text-purple-300" />;
    }
  };

  const isTopThree = rank <= 3;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ scale: isCurrentUser ? 1.02 : 1.01 }}
      onClick={onClick}
      className={`
        relative p-4 rounded-xl border-2 transition-all cursor-pointer
        ${
          isCurrentUser
            ? "bg-gradient-to-r from-blue-50 to-purple-50 border-blue-400 shadow-lg ring-2 ring-blue-300"
            : isTopThree
            ? "bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-400"
            : "bg-white border-gray-200 hover:border-purple-300 hover:shadow-md"
        }
      `}
    >
      {/* Top indicator for current user */}
      {isCurrentUser && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
          You
        </div>
      )}

      <div className="flex items-center gap-4">
        {/* Rank Badge */}
        <div className="flex-shrink-0">
          <motion.div
            className={`
              w-14 h-14 rounded-full flex items-center justify-center font-bold text-white shadow-lg
              bg-gradient-to-br ${getMedalColor(rank)}
            `}
            whileHover={{ scale: 1.1, rotate: 5 }}
          >
            {isTopThree ? (
              <div className="flex flex-col items-center">
                {getMedalIcon(rank)}
              </div>
            ) : (
              <span className="text-lg">#{rank}</span>
            )}
          </motion.div>
        </div>

        {/* Character Avatar */}
        <div className="flex-shrink-0">
          {character ? (
            <CharacterAvatar character={character} size="sm" />
          ) : profileImage ? (
            <img
              src={profileImage}
              alt={username}
              className="w-14 h-14 rounded-full object-cover border-2 border-purple-300"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center text-white font-bold text-xl">
              {username[0]?.toUpperCase() || "?"}
            </div>
          )}
        </div>

        {/* User Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-bold text-lg text-gray-800 truncate">
              {username}
            </h3>
            {isTopThree && (
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
            )}
          </div>

          <div className="flex items-center gap-3 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <TrendingUp className="w-4 h-4 text-purple-500" />
              <span className="font-semibold">Lvl {level}</span>
            </div>
            <div className="flex items-center gap-1">
              <Zap className="w-4 h-4 text-yellow-500" />
              <span className="font-semibold">
                {totalXP.toLocaleString()} XP
              </span>
            </div>
          </div>

          {/* Additional Stats */}
          <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <span>🔥</span>
              <span>{streak} streak</span>
            </div>
            <div className="flex items-center gap-1">
              <span>⚔️</span>
              <span>{completedMissionsCount} missions</span>
            </div>
            <div className="flex items-center gap-1">
              <Award className="w-3 h-3" />
              <span>{achievementCount} achievements</span>
            </div>
          </div>
        </div>

        {/* Top Achievements Preview */}
        {topAchievements.length > 0 && (
          <div className="hidden lg:flex items-center gap-1">
            {topAchievements.map((achievement, index) => (
              <div
                key={index}
                className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center text-lg shadow-sm"
                title={achievement.title}
              >
                {achievement.icon}
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default LeaderboardCard;
