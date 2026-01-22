import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const API_BASE_URL =
    import.meta.env.VITE_API_URL || "http://localhost:5000/api";
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      navigate("/admin/login");
      return;
    }
    fetchStatistics();
  }, []);

  const fetchStatistics = async () => {
    try {
      const token = localStorage.getItem("adminToken");
      const response = await axios.get(
        `${API_BASE_URL}/admin/statistics`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      // The response is wrapped in response.data.data due to successResponse helper
      setStatistics(response.data.data.statistics);
    } catch (error) {
      console.error("Error fetching statistics:", error);
      if (error.response?.status === 401) {
        navigate("/admin/login");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminData");
    navigate("/admin/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-900 text-2xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 sm:px-6 py-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="text-2xl font-bold text-gray-900">
              Admin Dashboard
            </h1>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-lg transition-all w-full sm:w-auto"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">
                  Total Skills
                </p>
                <p className="text-4xl font-bold text-gray-900 mt-2">
                  {statistics?.totalSkills || 0}
                </p>
              </div>
              <div className="text-4xl text-gray-400">⚔️</div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">
                  Total Missions
                </p>
                <p className="text-4xl font-bold text-gray-900 mt-2">
                  {statistics?.totalMissions || 0}
                </p>
              </div>
              <div className="text-4xl text-gray-400">🎯</div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">
                  Active Skills
                </p>
                <p className="text-4xl font-bold text-gray-900 mt-2">
                  {statistics?.activeSkills || 0}
                </p>
              </div>
              <div className="text-4xl text-gray-400">✨</div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            to="/admin/skills"
            className="bg-white rounded-xl p-8 border border-gray-200 shadow-sm hover:shadow-md transition-all"
          >
            <div>
              <div className="text-4xl mb-4 text-gray-400">⚔️</div>
              <h2 className="text-xl font-bold mb-2 text-gray-900">
                Manage Skills
              </h2>
              <p className="text-gray-500 text-sm">
                Create, edit, and delete skills
              </p>
            </div>
          </Link>

          <Link
            to="/admin/missions"
            className="bg-white rounded-xl p-8 border border-gray-200 shadow-sm hover:shadow-md transition-all"
          >
            <div>
              <div className="text-4xl mb-4 text-gray-400">🎯</div>
              <h2 className="text-xl font-bold mb-2 text-gray-900">
                Manage Missions
              </h2>
              <p className="text-gray-500 text-sm">
                Create, edit, and delete missions
              </p>
            </div>
          </Link>

          <Link
            to="/admin/users"
            className="bg-white rounded-xl p-8 border border-gray-200 shadow-sm hover:shadow-md transition-all"
          >
            <div>
              <div className="text-4xl mb-4 text-gray-400">👥</div>
              <h2 className="text-xl font-bold mb-2 text-gray-900">
                Manage Users
              </h2>
              <p className="text-gray-500 text-sm">
                View and manage user accounts
              </p>
            </div>
          </Link>
        </div>

        {/* Charts Section */}
        {statistics && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Mission Types */}
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                Missions by Type
              </h3>
              <div className="space-y-3">
                {statistics.missionsByType?.map((item) => (
                  <div
                    key={item._id}
                    className="flex items-center justify-between"
                  >
                    <span className="text-gray-600 capitalize">{item._id}</span>
                    <span className="text-gray-900 font-semibold">
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Skill Categories */}
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                Skills by Category
              </h3>
              <div className="space-y-3">
                {statistics.skillsByCategory?.map((item) => (
                  <div
                    key={item._id}
                    className="flex items-center justify-between"
                  >
                    <span className="text-gray-600 capitalize">{item._id}</span>
                    <span className="text-gray-900 font-semibold">
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
