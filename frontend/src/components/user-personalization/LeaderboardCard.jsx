import {
  Trophy,
  Medal,
  Crown,
  TrendingUp,
  Star,
  Award,
  Zap,
} from "lucide-react";

/**
 * LeaderboardCard Component
 * Displays a user's ranking on the leaderboard
 */
const LeaderboardCard = ({
  rank,
  userId,
  username,
  profileImage,
  level,
  totalXP,
  streak,
  completedMissionsCount,
  achievementCount,
  topAchievements = [],
  isCurrentUser = false,
  onClick,
}) => {
  const showAchievementCount = typeof achievementCount === "number";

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
        return "from-teal-400 to-sky-500";
    }
  };

  const getMedalIcon = (rank) => {
    switch (rank) {
      case 1:
        return <Crown className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-300" />;
      case 2:
        return <Medal className="w-5 h-5 sm:w-6 sm:h-6 text-gray-300" />;
      case 3:
        return <Medal className="w-5 h-5 sm:w-6 sm:h-6 text-orange-300" />;
      default:
        return <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-sky-200" />;
    }
  };

  const isTopThree = rank <= 3;

  return (
    <div
      onClick={onClick}
      className={`
        group relative p-4 rounded-xl border-2 transition-all cursor-pointer
        transform-gpu ${isCurrentUser ? "hover:scale-[1.02]" : "hover:scale-[1.01]"}
        ${
          isCurrentUser
            ? "bg-gradient-to-r from-teal-50 to-sky-50 border-teal-300 shadow-lg ring-2 ring-teal-200"
            : isTopThree
            ? "bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-400"
            : "bg-white border-gray-200 hover:border-sky-200 hover:shadow-md"
        }
      `}
    >
      {/* Top indicator for current user */}
      {isCurrentUser && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-teal-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
          You
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Rank Badge */}
          <div className="flex-shrink-0">
            <div
              className={`
                w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center font-bold text-white shadow-lg
                bg-gradient-to-br ${getMedalColor(rank)} transition-transform group-hover:scale-105 group-hover:rotate-3
              `}
            >
              {isTopThree ? (
                <div className="flex flex-col items-center">
                  {getMedalIcon(rank)}
                </div>
              ) : (
                <span className="text-base sm:text-lg">#{rank}</span>
              )}
            </div>
          </div>

          {/* Profile Avatar */}
          <div className="flex-shrink-0">
            {profileImage ? (
              <img
                src={profileImage}
                alt={username}
                loading="lazy"
                decoding="async"
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover border-2 border-sky-200"
              />
            ) : (
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-teal-400 to-sky-500 flex items-center justify-center text-white font-bold text-lg sm:text-xl">
                {username[0]?.toUpperCase() || "?"}
              </div>
            )}
          </div>
        </div>

        {/* User Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-bold text-base sm:text-lg text-gray-800 truncate">
              {username}
            </h3>
            {isTopThree && (
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-700">
            <div className="flex items-center gap-1">
              <TrendingUp className="w-4 h-4 text-teal-500" />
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
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-[11px] sm:text-xs text-slate-600">
            <div className="flex items-center gap-1">
              <span>🔥</span>
              <span>{streak} streak</span>
            </div>
            <div className="flex items-center gap-1">
              <span>⚔️</span>
              <span>{completedMissionsCount} missions</span>
            </div>
            {showAchievementCount && (
              <div className="flex items-center gap-1">
                <Award className="w-3 h-3" />
                <span>{achievementCount} achievements</span>
              </div>
            )}
          </div>
        </div>

        {/* Top Achievements Preview */}
        {topAchievements.length > 0 && (
          <div className="hidden lg:flex items-center gap-1">
            {topAchievements.map((achievement, index) => (
              <div
                key={index}
                className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-400 to-sky-500 flex items-center justify-center text-lg shadow-sm"
                title={achievement.title}
              >
                {achievement.icon}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LeaderboardCard;
