import { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Trophy,
  Users,
  Crown,
} from "lucide-react";
import LeaderboardCard from "../../components/user-personalization/LeaderboardCard";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import { useAuthStore } from "../../store/user-personalization/authStore";
import { cacheManager } from "../../lib/cache";
import {
  getGlobalLeaderboard,
} from "../../services/user-personalization/leaderboardService";

const LEADERBOARD_LIMIT = 30;

/**
 * LeaderboardPage Component
 * Displays global rankings and competitive features
 */
const LeaderboardPage = () => {
  const user = useAuthStore((state) => state.user);
  const currentUserId = user?._id || user?.id;
  const [sortBy, setSortBy] = useState("totalXP");
  const cachedLeaderboardRef = useRef(cacheManager.get("leaderboard"));
  const [loading, setLoading] = useState(!cachedLeaderboardRef.current);

  // Data states
  const [leaderboardData, setLeaderboardData] = useState({
    rankings: [],
    totalUsers: 0,
    totalPages: 1,
    ...cachedLeaderboardRef.current,
  });

  // Fetch all data
  const fetchLeaderboardData = async ({ showLoader = true } = {}) => {
    try {
      if (showLoader) setLoading(true);

      const leaderboard = await getGlobalLeaderboard({
        limit: LEADERBOARD_LIMIT,
      });
      const nextData =
        leaderboard || { rankings: [], totalUsers: 0, totalPages: 1 };
      setLeaderboardData(nextData);
      cacheManager.set("leaderboard", nextData);
    } catch (error) {
      console.error("Failed to fetch leaderboard:", error);
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchLeaderboardData({ showLoader: !cachedLeaderboardRef.current });
  }, []);

  const handleSortChange = (newSort) => {
    if (newSort === sortBy) return;
    setSortBy(newSort);
  };

  const sortedRankings = useMemo(() => {
    if (sortBy === "totalXP") {
      return leaderboardData.rankings;
    }

    const rankings = [...leaderboardData.rankings];
    const getValue = (entry) => {
      if (sortBy === "level") return entry.level || 0;
      return entry.totalXP || 0;
    };

    return rankings
      .sort((a, b) => getValue(b) - getValue(a))
      .map((entry, index) => ({ ...entry, rank: index + 1 }));
  }, [leaderboardData.rankings, sortBy]);

  const topXPUser = useMemo(() => {
    if (!leaderboardData.rankings.length) return null;
    return leaderboardData.rankings.reduce((best, current) => {
      if (!best) return current;
      const bestXP = best.totalXP || 0;
      const currentXP = current.totalXP || 0;
      return currentXP > bestXP ? current : best;
    }, null);
  }, [leaderboardData.rankings]);

  const topLevelUser = useMemo(() => {
    if (!leaderboardData.rankings.length) return null;
    return leaderboardData.rankings.reduce((best, current) => {
      if (!best) return current;
      const bestLevel = best.level || 0;
      const currentLevel = current.level || 0;
      return currentLevel > bestLevel ? current : best;
    }, null);
  }, [leaderboardData.rankings]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-slate-50 to-amber-50 flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-slate-50 to-amber-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center gap-3 mb-2">
            <Trophy className="w-12 h-12 text-amber-500" />
            <h1 className="text-5xl font-bold bg-gradient-to-r from-slate-900 via-teal-600 to-sky-600 bg-clip-text text-transparent">
              Leaderboard
            </h1>
          </div>
          <p className="text-gray-600 text-lg">
            Compete with other players and climb to the top!
          </p>
        </motion.div>

        {/* Overview (no extra fetch) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
        >
          <div className="bg-white rounded-xl p-6 shadow-lg border-2 border-amber-200">
            <div className="flex items-center gap-3 mb-2">
              <Users className="w-8 h-8 text-amber-500" />
              <div>
                <p className="text-sm text-gray-600">Total Players</p>
                <p className="text-2xl font-bold text-gray-800">
                  {leaderboardData.totalUsers}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg border-2 border-teal-200">
            <div className="flex items-center gap-3 mb-2">
              <Crown className="w-8 h-8 text-teal-500" />
              <div>
                <p className="text-sm text-gray-600">Top XP</p>
                <p className="text-lg font-bold text-gray-800">
                  {topXPUser?.username || "N/A"}
                </p>
                <p className="text-xs text-teal-600">
                  {topXPUser?.totalXP?.toLocaleString?.() || 0} XP
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg border-2 border-sky-200">
            <div className="flex items-center gap-3 mb-2">
              <Trophy className="w-8 h-8 text-sky-500" />
              <div>
                <p className="text-sm text-gray-600">Top Level</p>
                <p className="text-lg font-bold text-gray-800">
                  {topLevelUser?.username || "N/A"}
                </p>
                <p className="text-xs text-sky-600">
                  Level {topLevelUser?.level || 0}
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Sort */}
        <div className="flex items-center gap-3 mb-6">
          <span className="text-sm font-semibold text-slate-600">
            Sort by:
          </span>
          <button
            onClick={() => handleSortChange("totalXP")}
            className={`px-4 py-2 rounded-lg font-semibold transition-all ${
              sortBy === "totalXP"
                ? "bg-teal-500 text-white shadow-lg"
                : "bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            XP
          </button>
          <button
            onClick={() => handleSortChange("level")}
            className={`px-4 py-2 rounded-lg font-semibold transition-all ${
              sortBy === "level"
                ? "bg-teal-500 text-white shadow-lg"
                : "bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            Level
          </button>
        </div>

        {/* Leaderboard Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key="global"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
          >
            <div className="space-y-3">
              {sortedRankings.map((ranking) => (
                <LeaderboardCard
                  key={ranking.userId}
                  {...ranking}
                  isCurrentUser={ranking.userId === currentUserId}
                />
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default LeaderboardPage;
