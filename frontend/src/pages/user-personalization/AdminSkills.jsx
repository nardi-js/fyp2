import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

const AdminSkills = () => {
  const navigate = useNavigate();
  const API_BASE_URL =
    import.meta.env.VITE_API_URL || "http://localhost:5000/api";
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingSkill, setEditingSkill] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    difficulty: "beginner",
    duration: 30,
    xpReward: 100,
    icon: "⚔️",
    color: "#3b82f6",
    prerequisites: [],
    relatedSkills: [],
    sourcesText: "",
    tagsText: "",
    isActive: true,
  });

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      navigate("/admin/login");
      return;
    }
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      const token = localStorage.getItem("adminToken");
      const response = await axios.get(`${API_BASE_URL}/admin/skills`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      // The response is wrapped in response.data.data due to successResponse helper
      setSkills(response.data.data.skills);
    } catch (error) {
      console.error("Error fetching skills:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("adminToken");
    const sources = formData.sourcesText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    const tags = formData.tagsText
      .split(/[,\r?\n]/)
      .map((tag) => tag.trim())
      .filter(Boolean);

    try {
      const payload = {
        ...formData,
        sources,
        tags,
      };
      delete payload.sourcesText;
      delete payload.tagsText;
      if (editingSkill) {
        await axios.put(
          `${API_BASE_URL}/admin/skills/${editingSkill._id}`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } },
        );
      } else {
        await axios.post(`${API_BASE_URL}/admin/skills`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }

      setShowForm(false);
      setEditingSkill(null);
      resetForm();
      fetchSkills();
    } catch (error) {
      console.error("Error saving skill:", error);
      alert(error.response?.data?.message || "Error saving skill");
    }
  };

  const handleEdit = (skill) => {
    setEditingSkill(skill);
    setFormData({
      title: skill.title,
      description: skill.description,
      category: skill.category,
      difficulty: skill.difficulty,
      duration: skill.duration,
      xpReward: skill.xpReward,
      icon: skill.icon,
      color: skill.color,
      prerequisites: skill.prerequisites?.map((p) => p._id || p) || [],
      relatedSkills: skill.relatedSkills?.map((r) => r._id || r) || [],
      sourcesText: Array.isArray(skill.sources) ? skill.sources.join("\n") : "",
      tagsText: Array.isArray(skill.tags) ? skill.tags.join(", ") : "",
      isActive: skill.isActive !== undefined ? skill.isActive : true,
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (
      !confirm(
        "Are you sure you want to delete this skill? This will also delete all its missions.",
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("adminToken");
      await axios.delete(`${API_BASE_URL}/admin/skills/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchSkills();
    } catch (error) {
      console.error("Error deleting skill:", error);
      alert(error.response?.data?.message || "Error deleting skill");
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      category: "",
      difficulty: "beginner",
      duration: 30,
      xpReward: 100,
      icon: "⚔️",
      color: "#3b82f6",
      prerequisites: [],
      relatedSkills: [],
      sourcesText: "",
      tagsText: "",
      isActive: true,
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 sm:px-6 py-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <Link
                to="/admin/dashboard"
                className="text-gray-600 hover:text-gray-900"
              >
                ← Back
              </Link>
              <h1 className="text-2xl font-bold text-gray-900">
                Manage Skills
              </h1>
            </div>
            <button
              onClick={() => {
                setEditingSkill(null);
                resetForm();
                setShowForm(true);
              }}
              className="px-6 py-2 bg-gray-900 text-white rounded-lg font-semibold hover:bg-gray-800 transition-all w-full sm:w-auto"
            >
              + Add Skill
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl p-5 sm:p-8 max-w-2xl w-full border border-gray-200 max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                {editingSkill ? "Edit Skill" : "Create New Skill"}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Title
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) =>
                        setFormData({ ...formData, title: e.target.value })
                      }
                      className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Category
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.category}
                      onChange={(e) =>
                        setFormData({ ...formData, category: e.target.value })
                      }
                      className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Description
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Sources (one URL per line)
                  </label>
                  <textarea
                    rows={3}
                    value={formData.sourcesText}
                    onChange={(e) =>
                      setFormData({ ...formData, sourcesText: e.target.value })
                    }
                    placeholder="https://example.com/resource"
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Tags (comma or newline separated)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.tagsText}
                    onChange={(e) =>
                      setFormData({ ...formData, tagsText: e.target.value })
                    }
                    placeholder="react, frontend, ui engineering"
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    These tags will be saved to the skill and used for matching.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Difficulty
                    </label>
                    <select
                      value={formData.difficulty}
                      onChange={(e) =>
                        setFormData({ ...formData, difficulty: e.target.value })
                      }
                      className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Duration (minutes)
                    </label>
                    <input
                      type="number"
                      required
                      value={formData.duration}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          duration: parseInt(e.target.value),
                        })
                      }
                      className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      XP Reward
                    </label>
                    <input
                      type="number"
                      required
                      value={formData.xpReward}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          xpReward: parseInt(e.target.value),
                        })
                      }
                      className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Icon
                    </label>
                    <input
                      type="text"
                      value={formData.icon}
                      onChange={(e) =>
                        setFormData({ ...formData, icon: e.target.value })
                      }
                      className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Color
                    </label>
                    <input
                      type="color"
                      value={formData.color}
                      onChange={(e) =>
                        setFormData({ ...formData, color: e.target.value })
                      }
                      className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Prerequisites
                    </label>
                    <div className="bg-gray-50 border border-gray-300 rounded-lg p-3 max-h-[180px] overflow-y-auto space-y-2">
                      {skills.length === 0 && (
                        <p className="text-sm text-gray-400">
                          No skills available yet
                        </p>
                      )}
                      {skills
                        .filter(
                          (s) => !editingSkill || s._id !== editingSkill._id,
                        )
                        .map((skill) => (
                          <label
                            key={skill._id}
                            className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={formData.prerequisites?.includes(
                                skill._id,
                              )}
                              onChange={(e) => {
                                const newPrerequisites =
                                  e.target.checked ?
                                    [
                                      ...(formData.prerequisites || []),
                                      skill._id,
                                    ]
                                  : (formData.prerequisites || []).filter(
                                      (id) => id !== skill._id,
                                    );
                                setFormData({
                                  ...formData,
                                  prerequisites: newPrerequisites,
                                });
                              }}
                              className="w-4 h-4 text-gray-900 rounded focus:ring-gray-900"
                            />
                            <span className="text-sm text-gray-900">
                              {skill.icon} {skill.title}
                            </span>
                          </label>
                        ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Select skills required before this one
                    </p>
                  </div>

                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Related Skills
                    </label>
                    <div className="bg-gray-50 border border-gray-300 rounded-lg p-3 max-h-[180px] overflow-y-auto space-y-2">
                      {skills.length === 0 && (
                        <p className="text-sm text-gray-400">
                          No skills available yet
                        </p>
                      )}
                      {skills
                        .filter(
                          (s) => !editingSkill || s._id !== editingSkill._id,
                        )
                        .map((skill) => (
                          <label
                            key={skill._id}
                            className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={formData.relatedSkills?.includes(
                                skill._id,
                              )}
                              onChange={(e) => {
                                const newRelatedSkills =
                                  e.target.checked ?
                                    [
                                      ...(formData.relatedSkills || []),
                                      skill._id,
                                    ]
                                  : (formData.relatedSkills || []).filter(
                                      (id) => id !== skill._id,
                                    );
                                setFormData({
                                  ...formData,
                                  relatedSkills: newRelatedSkills,
                                });
                              }}
                              className="w-4 h-4 text-gray-900 rounded focus:ring-gray-900"
                            />
                            <span className="text-sm text-gray-900">
                              {skill.icon} {skill.title}
                            </span>
                          </label>
                        ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Select similar or recommended skills
                    </p>
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-2 text-gray-900">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) =>
                        setFormData({ ...formData, isActive: e.target.checked })
                      }
                      className="w-4 h-4 rounded"
                    />
                    <span className="text-sm font-medium">
                      Active (visible to users)
                    </span>
                  </label>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mt-6">
                  <button
                    type="submit"
                    className="flex-1 bg-gray-900 text-white py-3 rounded-lg font-semibold hover:bg-gray-800 transition-all"
                  >
                    {editingSkill ? "Update" : "Create"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setEditingSkill(null);
                      resetForm();
                    }}
                    className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Skills List */}
        {loading ?
          <div className="text-gray-900 text-center text-2xl">Loading...</div>
        : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {skills.map((skill) => (
              <div
                key={skill._id}
                className="bg-white rounded-xl p-4 sm:p-6 border border-gray-200 shadow-sm hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between mb-4 gap-3">
                  <div className="text-3xl sm:text-4xl">{skill.icon}</div>
                  <div className="flex flex-wrap gap-2 justify-end">
                    <button
                      onClick={() => handleEdit(skill)}
                      className="px-3 py-1 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded text-sm font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(skill._id)}
                      className="px-3 py-1 bg-red-50 hover:bg-red-100 text-red-600 rounded text-sm font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {skill.title}
                </h3>
                <p className="text-xs text-gray-500 font-mono mb-3">
                  ID: {skill._id}
                </p>
                <p className="text-gray-600 text-sm mb-4">
                  {skill.description}
                </p>

                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs font-medium">
                    {skill.category}
                  </span>
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium capitalize">
                    {skill.difficulty}
                  </span>
                  <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">
                    {skill.missionCount} missions
                  </span>
                  {skill.prerequisites && skill.prerequisites.length > 0 && (
                    <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded text-xs font-medium">
                      🔒 {skill.prerequisites.length} prereq
                    </span>
                  )}
                  {skill.relatedSkills && skill.relatedSkills.length > 0 && (
                    <span className="px-2 py-1 bg-cyan-100 text-cyan-700 rounded text-xs font-medium">
                      🔗 {skill.relatedSkills.length} related
                    </span>
                  )}
                  {skill.isActive === false && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-medium">
                      ⏸️ Inactive
                    </span>
                  )}
                  {Array.isArray(skill.sources) && skill.sources.length > 0 && (
                    <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs font-medium">
                      📚 {skill.sources.length} sources
                    </span>
                  )}
                </div>

                {Array.isArray(skill.tags) && skill.tags.length > 0 && (
                  <div className="mb-4">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-500 mb-2">
                      Tags
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {skill.tags.slice(0, 10).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-between text-sm text-gray-500">
                  <span>⏱️ {skill.duration}m</span>
                  <span>⭐ {skill.xpReward} XP</span>
                </div>
              </div>
            ))}
          </div>
        }
      </div>
    </div>
  );
};

export default AdminSkills;
