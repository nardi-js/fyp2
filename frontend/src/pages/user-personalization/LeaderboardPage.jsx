import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Trophy,
  TrendingUp,
  Users,
  Target,
  RefreshCw,
  Filter,
  Crown,
  Zap,
  Award,
  Medal,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import LeaderboardCard from "../../components/user-personalization/LeaderboardCard";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import { useAuthStore } from "../../store/user-personalization/authStore";
import { cacheManager } from "../../lib/cache";
import {
  getGlobalLeaderboard,
  getMyRank,
  getLeaderboardStats,
  getNearbyCompetitors,
} from "../../services/user-personalization/leaderboardService";

/**
 * LeaderboardPage Component
 * Displays global rankings and competitive features
 */
const LeaderboardPage = () => {
  const user = useAuthStore((state) => state.user);
  const currentUserId = user?._id || user?.id;
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sortBy, setSortBy] = useState("totalXP");
  const [currentPage, setCurrentPage] = useState(1);
  const [view, setView] = useState("global"); // global, nearby, myRank

  // Data states
  const [leaderboardData, setLeaderboardData] = useState({
    rankings: [],
    totalUsers: 0,
    totalPages: 1,
  });
  const [myRankData, setMyRankData] = useState(null);
  const [stats, setStats] = useState(null);
  const [nearbyCompetitors, setNearbyCompetitors] = useState([]);

  // Auto-refresh timer
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState(true);

  // Fetch all data
  const fetchLeaderboardData = async (showLoader = true) => {
    const leaderboardKey = `leaderboard_${sortBy}_${currentPage}`;
    const statsKey = "leaderboard_stats";
    const myRankKey = `leaderboard_myrank_${sortBy}`;
    const nearbyKey = `leaderboard_nearby_${sortBy}`;

    let hasCachedLeaderboard = false;
    if (showLoader) {
      const cachedLeaderboard = cacheManager.get(leaderboardKey);
      const cachedStats = cacheManager.get(statsKey);
      const cachedRank = cacheManager.get(myRankKey);
      const cachedNearby = cacheManager.get(nearbyKey);

      if (cachedLeaderboard) {
        setLeaderboardData(cachedLeaderboard);
        setLoading(false);
        hasCachedLeaderboard = true;
      }
      if (cachedStats) setStats(cachedStats);
      if (cachedRank) setMyRankData(cachedRank);
      if (cachedNearby) setNearbyCompetitors(cachedNearby);
    }

    try {
      if (showLoader && !hasCachedLeaderboard) setLoading(true);
      else setRefreshing(true);

      const [leaderboard, rankData, statsData, competitors] = await Promise.all(
        [
          getGlobalLeaderboard({ sortBy, page: currentPage, limit: 50 }),
          getMyRank(sortBy),
          getLeaderboardStats(),
          getNearbyCompetitors(5),
        ]
      );

      setLeaderboardData(leaderboard.data);
      setMyRankData(rankData.data);
      setStats(statsData.data);
      setNearbyCompetitors(competitors.data.competitors);

      cacheManager.set(leaderboardKey, leaderboard.data);
      cacheManager.set(statsKey, statsData.data);
      cacheManager.set(myRankKey, rankData.data);
      cacheManager.set(nearbyKey, competitors.data.competitors);
    } catch (error) {
      console.error("Failed to fetch leaderboard:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchLeaderboardData();
  }, [sortBy, currentPage]);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    if (!autoRefreshEnabled) return;

    const interval = setInterval(() => {
      fetchLeaderboardData(false);
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [autoRefreshEnabled, sortBy, currentPage]);

  const handleRefresh = () => {
    fetchLeaderboardData(false);
  };

  const handleSortChange = (newSort) => {
    setSortBy(newSort);
    setCurrentPage(1);
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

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

        {/* Stats Overview */}
        {stats && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8"
          >
            <div className="bg-white rounded-xl p-6 shadow-lg border-2 border-amber-200">
              <div className="flex items-center gap-3 mb-2">
                <Users className="w-8 h-8 text-amber-500" />
                <div>
                  <p className="text-sm text-gray-600">Total Players</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {stats.totalActivePlayers}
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
                    {stats.topPerformers.highestXP?.username || "N/A"}
                  </p>
                  <p className="text-xs text-teal-600">
                    {stats.topPerformers.highestXP?.value.toLocaleString()} XP
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg border-2 border-sky-200">
              <div className="flex items-center gap-3 mb-2">
                <Medal className="w-8 h-8 text-sky-500" />
                <div>
                  <p className="text-sm text-gray-600">Highest Level</p>
                  <p className="text-lg font-bold text-gray-800">
                    {stats.topPerformers.highestLevel?.username || "N/A"}
                  </p>
                  <p className="text-xs text-sky-600">
                    Level {stats.topPerformers.highestLevel?.value || 0}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg border-2 border-amber-200">
              <div className="flex items-center gap-3 mb-2">
                <Zap className="w-8 h-8 text-amber-500" />
                <div>
                  <p className="text-sm text-gray-600">Longest Streak</p>
                  <p className="text-lg font-bold text-gray-800">
                    {stats.topPerformers.longestStreak?.username || "N/A"}
                  </p>
                  <p className="text-xs text-amber-600">
                    🔥 {stats.topPerformers.longestStreak?.value || 0} days
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* My Rank Card */}
        {myRankData && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="bg-gradient-to-r from-teal-500 to-sky-500 rounded-xl p-6 shadow-xl text-white">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <Target className="w-6 h-6" />
                  Your Rank
                </h2>
                <div className="text-right">
                  <p className="text-sm opacity-90">Top</p>
                  <p className="text-3xl font-bold">{myRankData.percentile}%</p>
                </div>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm opacity-90 mb-1">Current Position</p>
                    <p className="text-4xl font-bold">
                      #{myRankData.rank}
                      <span className="text-lg ml-2">
                        / {myRankData.totalUsers}
                      </span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm opacity-90 mb-1">Your Stats</p>
                    <div className="flex gap-4 text-sm">
                      <div>
                        <p className="opacity-75">Level</p>
                        <p className="font-bold text-xl">
                          {myRankData.user.level}
                        </p>
                      </div>
                      <div>
                        <p className="opacity-75">Total XP</p>
                        <p className="font-bold text-xl">
                          {myRankData.user.totalXP.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          {/* View Tabs */}
          <div className="flex gap-2">
            <button
              onClick={() => setView("global")}
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                view === "global"
                  ? "bg-teal-500 text-white shadow-lg"
                  : "bg-white text-gray-700 hover:bg-gray-100"
              }`}
            >
              <Trophy className="w-4 h-4 inline mr-2" />
              Global
            </button>
            <button
              onClick={() => setView("nearby")}
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                view === "nearby"
                  ? "bg-teal-500 text-white shadow-lg"
                  : "bg-white text-gray-700 hover:bg-gray-100"
              }`}
            >
              <Users className="w-4 h-4 inline mr-2" />
              Nearby
            </button>
          </div>

          {/* Sort & Refresh */}
          <div className="flex items-center gap-3">
            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 bg-white rounded-lg px-4 py-2 shadow-md">
              <Filter className="w-4 h-4 text-gray-600" />
              <select
                value={sortBy}
                onChange={(e) => handleSortChange(e.target.value)}
                className="bg-transparent border-none outline-none font-semibold text-gray-700 cursor-pointer"
              >
                <option value="totalXP">Total XP</option>
                <option value="level">Level</option>
                <option value="streak">Streak</option>
                <option value="completedMissionsCount">Missions</option>
              </select>
            </div>

            {/* Refresh Button */}
            <motion.button
              onClick={handleRefresh}
              disabled={refreshing}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-white rounded-lg px-4 py-2 shadow-md flex items-center gap-2 text-gray-700 font-semibold hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </motion.button>

            {/* Auto-refresh Toggle */}
            <button
              onClick={() => setAutoRefreshEnabled(!autoRefreshEnabled)}
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                autoRefreshEnabled
                  ? "bg-green-500 text-white"
                  : "bg-gray-300 text-gray-700"
              }`}
            >
              Auto {autoRefreshEnabled ? "ON" : "OFF"}
            </button>
          </div>
        </div>

        {/* Leaderboard Content */}
        <AnimatePresence mode="wait">
          {view === "global" && (
            <motion.div
              key="global"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <div className="space-y-3">
                {leaderboardData.rankings.map((ranking) => (
                  <LeaderboardCard
                    key={ranking.userId}
                    {...ranking}
                    isCurrentUser={ranking.userId === currentUserId}
                  />
                ))}
              </div>

              {/* Pagination */}
              {leaderboardData.totalPages > 1 && (
                <div className="flex items-center justify-center gap-4 mt-8">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-4 py-2 bg-white rounded-lg shadow-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <span className="text-gray-700 font-semibold">
                    Page {currentPage} of {leaderboardData.totalPages}
                  </span>
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === leaderboardData.totalPages}
                    className="px-4 py-2 bg-white rounded-lg shadow-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {view === "nearby" && (
            <motion.div
              key="nearby"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <div className="bg-white rounded-xl p-6 shadow-lg mb-4">
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  Nearby Competitors
                </h3>
                <p className="text-gray-600 text-sm">
                  Players within ±5 levels of you
                </p>
              </div>

              <div className="space-y-3">
                {nearbyCompetitors.map((competitor, index) => (
                  <div key={competitor.userId} className="relative">
                    <LeaderboardCard
                      rank={index + 1}
                      {...competitor}
                      isCurrentUser={competitor.userId === currentUserId}
                    />
                    {competitor.levelDifference !== 0 && (
                      <div
                        className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-bold ${
                          competitor.levelDifference > 0
                            ? "bg-red-100 text-red-600"
                            : "bg-green-100 text-green-600"
                        }`}
                      >
                        {competitor.levelDifference > 0 ? "+" : ""}
                        {competitor.levelDifference} lvl
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default LeaderboardPage;
