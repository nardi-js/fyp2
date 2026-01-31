import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

const AdminMissions = () => {
  const navigate = useNavigate();
  const API_BASE_URL =
    import.meta.env.VITE_API_URL || "http://localhost:5000/api";
  const [missions, setMissions] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingMission, setEditingMission] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [editorMode, setEditorMode] = useState("form");
  const [jsonDraft, setJsonDraft] = useState("");
  const [jsonError, setJsonError] = useState("");
  const [selectedSkill, setSelectedSkill] = useState("");
  const [skillSearchQuery, setSkillSearchQuery] = useState("");
  const [formSkillSearchQuery, setFormSkillSearchQuery] = useState("");
  const [monsterImageMode, setMonsterImageMode] = useState("emoji");
  const [monsterUploadLoading, setMonsterUploadLoading] = useState(false);
  const [monsterUploadError, setMonsterUploadError] = useState("");
  const initialFormState = {
    title: "",
    description: "",
    type: "mcq",
    skillId: "",
    order: 1,
    xpReward: 50,
    difficulty: "medium",
    content: {},
    monster: {
      name: "Code Goblin",
      type: "bug",
      health: 50,
      attack: 10,
      image: "👾",
    },
  };
  const [formData, setFormData] = useState(initialFormState);

  const isImageUrl = (value) =>
    typeof value === "string" && /^(https?:|data:|blob:|\/)/.test(value);

  const parseTestCases = (value) =>
    String(value || "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

  const attachTestCaseText = (content) => {
    if (!content || typeof content !== "object") return content;
    if (typeof content.testCasesText === "string") return content;
    return {
      ...content,
      testCasesText: (content.testCases || []).join("\n"),
    };
  };

  const normalizeTestCases = (content) => {
    if (!content || typeof content !== "object") return content;
    const text = content.testCasesText;
    const testCases =
      typeof text === "string" ? parseTestCases(text) : content.testCases;
    const { testCasesText, ...rest } = content;
    return {
      ...rest,
      testCases,
    };
  };

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      navigate("/admin/login");
      return;
    }
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("adminToken");
      const [missionsRes, skillsRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/admin/missions`, {
          params: { summary: 1 },
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get(`${API_BASE_URL}/admin/skills`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      // The response is wrapped in response.data.data due to successResponse helper
      setMissions(missionsRes.data.data.missions);
      setSkills(skillsRes.data.data.skills);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const normalizeMissionPayload = (payload) => {
    if (!payload || typeof payload !== "object") return {};
    const normalized = {
      title: payload.title,
      description: payload.description,
      type: payload.type,
      skillId: payload.skillId?._id || payload.skillId?.id || payload.skillId,
      order: payload.order,
      xpReward: payload.xpReward,
      difficulty: payload.difficulty,
      content: payload.content,
      monster: payload.monster,
    };
    return Object.fromEntries(
      Object.entries(normalized).filter(([, value]) => value !== undefined),
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("adminToken");

    try {
      let payload = normalizeMissionPayload(formData);

      if (editorMode === "json") {
        try {
          const parsed = JSON.parse(jsonDraft);
          payload = normalizeMissionPayload(parsed);
          setJsonError("");
        } catch (error) {
          setJsonError("JSON tidak valid. Periksa formatnya.");
          return;
        }
      }

      if (payload.type === "coding") {
        payload.content = normalizeTestCases(payload.content || {});
      }

      if (payload.type === "final_boss" && payload.content?.stages) {
        payload.content = {
          ...payload.content,
          stages: payload.content.stages.map((stage) => ({
            ...stage,
            content: normalizeTestCases(stage.content || {}),
          })),
        };
      }

      if (editingMission) {
        await axios.put(
          `${API_BASE_URL}/admin/missions/${editingMission._id}`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } },
        );
      } else {
        await axios.post(`${API_BASE_URL}/admin/missions`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }

      setShowForm(false);
      setEditingMission(null);
      resetForm();
      setJsonDraft("");
      setJsonError("");
      fetchData();
    } catch (error) {
      console.error("Error saving mission:", error);
      alert(error.response?.data?.message || "Error saving mission");
    }
  };

  const handleEdit = async (mission) => {
    setShowForm(true);
    setFormLoading(true);
    setEditorMode("form");
    setJsonError("");
    try {
      const token = localStorage.getItem("adminToken");
      const response = await axios.get(
        `${API_BASE_URL}/admin/missions/${mission._id}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      const missionData = response.data.data.mission;

      setEditingMission(missionData);
      const nextContent =
        missionData.type === "final_boss" ?
          {
            stages:
              missionData.content?.stages?.length > 0 ?
                missionData.content.stages.map((stage) => ({
                  ...stage,
                  content: attachTestCaseText(stage.content || {}),
                }))
              : [createBossStage()],
          }
        : attachTestCaseText(missionData.content || {});
      setFormData({
        title: missionData.title,
        description: missionData.description,
        type: missionData.type,
        skillId: missionData.skillId._id,
        order: missionData.order,
        xpReward: missionData.xpReward,
        difficulty: missionData.difficulty,
        content: nextContent,
        monster: missionData.monster || {
          name: "Code Goblin",
          type: "bug",
          health: 50,
          attack: 10,
          image: "👾",
        },
      });
      const monsterImage = missionData.monster?.image || "";
      setMonsterImageMode(isImageUrl(monsterImage) ? "upload" : "emoji");
      setMonsterUploadError("");
      setJsonDraft(
        JSON.stringify(normalizeMissionPayload(missionData), null, 2),
      );
    } catch (error) {
      console.error("Error loading mission:", error);
      alert(error.response?.data?.message || "Error loading mission");
      setShowForm(false);
      setEditingMission(null);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this mission?")) {
      return;
    }

    try {
      const token = localStorage.getItem("adminToken");
      await axios.delete(`${API_BASE_URL}/admin/missions/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchData();
    } catch (error) {
      console.error("Error deleting mission:", error);
      alert(error.response?.data?.message || "Error deleting mission");
    }
  };

  const resetForm = () => {
    setFormData(initialFormState);
    setJsonDraft(
      JSON.stringify(normalizeMissionPayload(initialFormState), null, 2),
    );
    setJsonError("");
    setMonsterImageMode("emoji");
    setMonsterUploadError("");
    setFormSkillSearchQuery("");
  };

  const handleMonsterImageUpload = async (file) => {
    if (!file) return;
    const token = localStorage.getItem("adminToken");
    const payload = new FormData();
    payload.append("image", file);

    try {
      setMonsterUploadLoading(true);
      setMonsterUploadError("");
      const response = await axios.post(
        `${API_BASE_URL}/admin/missions/monster-image`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );
      const imageUrl = response.data?.data?.imageUrl;
      if (!imageUrl) {
        throw new Error("Upload failed");
      }
      setFormData({
        ...formData,
        monster: {
          ...formData.monster,
          image: imageUrl,
        },
      });
    } catch (error) {
      setMonsterUploadError(
        error.response?.data?.message || "Failed to upload image",
      );
    } finally {
      setMonsterUploadLoading(false);
    }
  };

  const getDefaultStageContent = (type) => {
    switch (type) {
      case "mcq":
        return {
          questions: [
            { question: "", options: ["", "", "", ""], correctAnswer: "" },
          ],
        };
      case "writing":
        return { prompt: "", minWords: 50 };
      case "reading":
        return { readingMaterial: "" };
      case "video":
        return { youtubeUrl: "" };
      case "pdf":
        return { pdfUrl: "" };
      case "coding":
        return { prompt: "", starterCode: "", testCases: [] };
      case "matching":
        return { pairs: [{ left: "", right: "" }] };
      default:
        return {};
    }
  };

  const createBossStage = (type = "mcq") => ({
    title: "",
    type,
    content: getDefaultStageContent(type),
  });

  const updateStages = (stages) => {
    setFormData({
      ...formData,
      content: { ...formData.content, stages },
    });
  };

  const updateStage = (stageIndex, updates) => {
    const stages = [...(formData.content.stages || [])];
    stages[stageIndex] = { ...stages[stageIndex], ...updates };
    updateStages(stages);
  };

  const updateStageContent = (stageIndex, updates) => {
    const stages = [...(formData.content.stages || [])];
    const currentStage = stages[stageIndex] || createBossStage();
    stages[stageIndex] = {
      ...currentStage,
      content: { ...currentStage.content, ...updates },
    };
    updateStages(stages);
  };

  const renderStageContentFields = (stage, stageIndex) => {
    switch (stage.type) {
      case "mcq": {
        const questions = stage.content.questions || [
          { question: "", options: ["", "", "", ""], correctAnswer: "" },
        ];
        return (
          <div className="space-y-6">
            {questions.map((q, qIndex) => (
              <div key={qIndex} className="space-y-3 p-4 bg-white/5 rounded-lg">
                <div className="flex items-center justify-between">
                  <h4 className="text-gray-900 font-medium">
                    Question {qIndex + 1}
                  </h4>
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        const newQuestions = questions.filter(
                          (_, i) => i !== qIndex,
                        );
                        updateStageContent(stageIndex, {
                          questions: newQuestions,
                        });
                      }}
                      className="text-red-400 hover:text-red-300 text-sm"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Question
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={q.question}
                    onChange={(e) => {
                      const newQuestions = [...questions];
                      newQuestions[qIndex].question = e.target.value;
                      updateStageContent(stageIndex, {
                        questions: newQuestions,
                      });
                    }}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Options (4 options)
                  </label>
                  {[0, 1, 2, 3].map((optIndex) => (
                    <input
                      key={optIndex}
                      type="text"
                      required
                      placeholder={`Option ${optIndex + 1}`}
                      value={q.options[optIndex] || ""}
                      onChange={(e) => {
                        const newQuestions = [...questions];
                        newQuestions[qIndex].options[optIndex] = e.target.value;
                        updateStageContent(stageIndex, {
                          questions: newQuestions,
                        });
                      }}
                      className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent mb-2"
                    />
                  ))}
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Correct Answer
                  </label>
                  <select
                    required
                    value={q.correctAnswer}
                    onChange={(e) => {
                      const newQuestions = [...questions];
                      newQuestions[qIndex].correctAnswer = e.target.value;
                      updateStageContent(stageIndex, {
                        questions: newQuestions,
                      });
                    }}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                  >
                    <option value="">Select Correct Answer</option>
                    {q.options
                      .filter((opt) => opt)
                      .map((opt, i) => (
                        <option key={i} value={opt}>
                          {opt}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                updateStageContent(stageIndex, {
                  questions: [
                    ...questions,
                    {
                      question: "",
                      options: ["", "", "", ""],
                      correctAnswer: "",
                    },
                  ],
                });
              }}
              className="w-full py-2 bg-green-500/20 hover:bg-green-500/30 text-green-300 rounded-lg"
            >
              + Add Question
            </button>
          </div>
        );
      }
      case "writing":
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">
                Prompt
              </label>
              <textarea
                required
                rows={3}
                value={stage.content.prompt || ""}
                onChange={(e) =>
                  updateStageContent(stageIndex, { prompt: e.target.value })
                }
                className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">
                Minimum Words
              </label>
              <input
                type="number"
                required
                value={stage.content.minWords || 50}
                onChange={(e) =>
                  updateStageContent(stageIndex, {
                    minWords: parseInt(e.target.value),
                  })
                }
                className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
              />
            </div>
          </div>
        );
      case "reading":
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">
                Reading Material (Markdown supported)
              </label>
              <textarea
                required
                rows={10}
                value={stage.content.readingMaterial || ""}
                onChange={(e) =>
                  updateStageContent(stageIndex, {
                    readingMaterial: e.target.value,
                  })
                }
                className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent font-mono text-sm"
                placeholder="# Title\n\nYour content here with **markdown** support"
              />
            </div>
          </div>
        );
      case "coding":
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">
                Problem Description
              </label>
              <textarea
                required
                rows={3}
                value={stage.content.prompt || ""}
                onChange={(e) =>
                  updateStageContent(stageIndex, { prompt: e.target.value })
                }
                className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">
                Starter Code
              </label>
              <textarea
                rows={5}
                value={stage.content.starterCode || ""}
                onChange={(e) =>
                  updateStageContent(stageIndex, {
                    starterCode: e.target.value,
                  })
                }
                className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent font-mono"
              />
            </div>
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">
                Test Cases (one per line, format: input =&gt; output)
              </label>
              <textarea
                rows={4}
                value={
                  stage.content.testCasesText ||
                  (stage.content.testCases || []).join("\n")
                }
                onChange={(e) =>
                  updateStageContent(stageIndex, {
                    testCasesText: e.target.value,
                  })
                }
                className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent font-mono text-sm"
                placeholder={"2 3 => 5\nhello => hello\n5 => 25"}
              />
            </div>
          </div>
        );
      case "matching": {
        const pairs = stage.content.pairs || [{ left: "", right: "" }];
        return (
          <div className="space-y-4">
            {pairs.map((pair, pIndex) => (
              <div
                key={pIndex}
                className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-white/5 rounded-lg"
              >
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Left Item {pIndex + 1}
                  </label>
                  <input
                    type="text"
                    required
                    value={pair.left}
                    onChange={(e) => {
                      const newPairs = [...pairs];
                      newPairs[pIndex].left = e.target.value;
                      updateStageContent(stageIndex, { pairs: newPairs });
                    }}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Right Item {pIndex + 1}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={pair.right}
                      onChange={(e) => {
                        const newPairs = [...pairs];
                        newPairs[pIndex].right = e.target.value;
                        updateStageContent(stageIndex, { pairs: newPairs });
                      }}
                      className="flex-1 px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                    />
                    {pairs.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const newPairs = pairs.filter((_, i) => i !== pIndex);
                          updateStageContent(stageIndex, { pairs: newPairs });
                        }}
                        className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                updateStageContent(stageIndex, {
                  pairs: [...pairs, { left: "", right: "" }],
                });
              }}
              className="w-full py-2 bg-green-500/20 hover:bg-green-500/30 text-green-300 rounded-lg"
            >
              + Add Pair
            </button>
          </div>
        );
      }
      default:
        return null;
    }
  };

  const renderContentFields = () => {
    switch (formData.type) {
      case "mcq":
        const questions = formData.content.questions || [
          { question: "", options: ["", "", "", ""], correctAnswer: "" },
        ];
        return (
          <div className="space-y-6">
            {questions.map((q, qIndex) => (
              <div key={qIndex} className="space-y-3 p-4 bg-white/5 rounded-lg">
                <div className="flex items-center justify-between">
                  <h4 className="text-gray-900 font-medium">
                    Question {qIndex + 1}
                  </h4>
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        const newQuestions = questions.filter(
                          (_, i) => i !== qIndex,
                        );
                        setFormData({
                          ...formData,
                          content: { questions: newQuestions },
                        });
                      }}
                      className="text-red-400 hover:text-red-300 text-sm"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Question
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={q.question}
                    onChange={(e) => {
                      const newQuestions = [...questions];
                      newQuestions[qIndex].question = e.target.value;
                      setFormData({
                        ...formData,
                        content: { questions: newQuestions },
                      });
                    }}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Options (4 options)
                  </label>
                  {[0, 1, 2, 3].map((optIndex) => (
                    <input
                      key={optIndex}
                      type="text"
                      required
                      placeholder={`Option ${optIndex + 1}`}
                      value={q.options[optIndex] || ""}
                      onChange={(e) => {
                        const newQuestions = [...questions];
                        newQuestions[qIndex].options[optIndex] = e.target.value;
                        setFormData({
                          ...formData,
                          content: { questions: newQuestions },
                        });
                      }}
                      className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent mb-2"
                    />
                  ))}
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Correct Answer
                  </label>
                  <select
                    required
                    value={q.correctAnswer}
                    onChange={(e) => {
                      const newQuestions = [...questions];
                      newQuestions[qIndex].correctAnswer = e.target.value;
                      setFormData({
                        ...formData,
                        content: { questions: newQuestions },
                      });
                    }}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                  >
                    <option value="">Select Correct Answer</option>
                    {q.options
                      .filter((opt) => opt)
                      .map((opt, i) => (
                        <option key={i} value={opt}>
                          {opt}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                setFormData({
                  ...formData,
                  content: {
                    questions: [
                      ...questions,
                      {
                        question: "",
                        options: ["", "", "", ""],
                        correctAnswer: "",
                      },
                    ],
                  },
                });
              }}
              className="w-full py-2 bg-green-500/20 hover:bg-green-500/30 text-green-300 rounded-lg"
            >
              + Add Question
            </button>
          </div>
        );

      case "writing":
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">
                Prompt
              </label>
              <textarea
                required
                rows={3}
                value={formData.content.prompt || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    content: { ...formData.content, prompt: e.target.value },
                  })
                }
                className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">
                Minimum Words
              </label>
              <input
                type="number"
                required
                value={formData.content.minWords || 50}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    content: {
                      ...formData.content,
                      minWords: parseInt(e.target.value),
                    },
                  })
                }
                className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
              />
            </div>
          </div>
        );

      case "reading":
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">
                Reading Material (Markdown supported)
              </label>
              <textarea
                required
                rows={10}
                value={formData.content.readingMaterial || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    content: { readingMaterial: e.target.value },
                  })
                }
                className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent font-mono text-sm"
                placeholder="# Title\n\nYour content here with **markdown** support"
              />
            </div>
          </div>
        );

      case "video":
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">
                YouTube URL
              </label>
              <input
                type="url"
                required
                value={formData.content.youtubeUrl || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    content: { ...formData.content, youtubeUrl: e.target.value },
                  })
                }
                className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                placeholder="https://www.youtube.com/watch?v=VIDEO_ID"
              />
              <p className="text-xs text-gray-500 mt-2">
                Gunakan link YouTube (watch, shorts, atau youtu.be).
              </p>
            </div>
          </div>
        );

      case "pdf":
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">
                PDF URL (Google Drive share link)
              </label>
              <input
                type="url"
                required
                value={formData.content.pdfUrl || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    content: { ...formData.content, pdfUrl: e.target.value },
                  })
                }
                className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                placeholder="https://drive.google.com/file/d/FILE_ID/view?usp=sharing"
              />
              <p className="text-xs text-gray-500 mt-2">
                Upload ke Google Drive, set shareable, lalu paste link di sini.
              </p>
            </div>
          </div>
        );

      case "coding":
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">
                Problem Description
              </label>
              <textarea
                required
                rows={3}
                value={formData.content.prompt || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    content: { ...formData.content, prompt: e.target.value },
                  })
                }
                className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">
                Starter Code
              </label>
              <textarea
                rows={5}
                value={formData.content.starterCode || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    content: {
                      ...formData.content,
                      starterCode: e.target.value,
                    },
                  })
                }
                className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent font-mono"
              />
            </div>
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">
                Test Cases (one per line, format: input =&gt; output)
              </label>
              <textarea
                rows={4}
                value={
                  formData.content.testCasesText ||
                  (formData.content.testCases || []).join("\n")
                }
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    content: {
                      ...formData.content,
                      testCasesText: e.target.value,
                    },
                  })
                }
                className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent font-mono text-sm"
                placeholder={"2 3 => 5\nhello => hello\n5 => 25"}
              />
            </div>
          </div>
        );

      case "matching":
        const pairs = formData.content.pairs || [{ left: "", right: "" }];
        return (
          <div className="space-y-4">
            {pairs.map((pair, pIndex) => (
              <div
                key={pIndex}
                className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-white/5 rounded-lg"
              >
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Left Item {pIndex + 1}
                  </label>
                  <input
                    type="text"
                    required
                    value={pair.left}
                    onChange={(e) => {
                      const newPairs = [...pairs];
                      newPairs[pIndex].left = e.target.value;
                      setFormData({
                        ...formData,
                        content: { pairs: newPairs },
                      });
                    }}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Right Item {pIndex + 1}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={pair.right}
                      onChange={(e) => {
                        const newPairs = [...pairs];
                        newPairs[pIndex].right = e.target.value;
                        setFormData({
                          ...formData,
                          content: { pairs: newPairs },
                        });
                      }}
                      className="flex-1 px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                    />
                    {pairs.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const newPairs = pairs.filter((_, i) => i !== pIndex);
                          setFormData({
                            ...formData,
                            content: { pairs: newPairs },
                          });
                        }}
                        className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                setFormData({
                  ...formData,
                  content: { pairs: [...pairs, { left: "", right: "" }] },
                });
              }}
              className="w-full py-2 bg-green-500/20 hover:bg-green-500/30 text-green-300 rounded-lg"
            >
              + Add Pair
            </button>
          </div>
        );

      case "final_boss": {
        const stages = formData.content.stages || [createBossStage()];
        return (
          <div className="space-y-4">
            {stages.map((stage, stageIndex) => (
              <div
                key={stageIndex}
                className="border border-gray-200 rounded-xl p-4 space-y-4"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="text"
                    placeholder={`Stage ${stageIndex + 1} title`}
                    value={stage.title || ""}
                    onChange={(e) =>
                      updateStage(stageIndex, { title: e.target.value })
                    }
                    className="flex-1 px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                  />
                  <select
                    value={stage.type}
                    onChange={(e) => {
                      const nextType = e.target.value;
                      updateStage(stageIndex, {
                        type: nextType,
                        content: getDefaultStageContent(nextType),
                      });
                    }}
                    className="px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                  >
                    <option value="mcq">MCQ</option>
                    <option value="writing">Writing</option>
                    <option value="reading">Reading</option>
                    <option value="coding">Coding</option>
                    <option value="matching">Matching</option>
                  </select>
                  {stages.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        const nextStages = stages.filter(
                          (_, i) => i !== stageIndex,
                        );
                        updateStages(nextStages);
                      }}
                      className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg"
                    >
                      Remove
                    </button>
                  )}
                </div>
                {renderStageContentFields(stage, stageIndex)}
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                updateStages([...stages, createBossStage()]);
              }}
              className="w-full py-2 bg-green-500/20 hover:bg-green-500/30 text-green-300 rounded-lg"
            >
              + Add Stage
            </button>
          </div>
        );
      }

      default:
        return null;
    }
  };

  const filteredMissions =
    selectedSkill ?
      missions.filter((m) => m.skillId._id === selectedSkill)
    : missions;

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
                Manage Missions
              </h1>
            </div>
            <button
              onClick={() => {
                setEditingMission(null);
                setEditorMode("form");
                resetForm();
                setShowForm(true);
              }}
              className="px-6 py-2 bg-gray-900 text-white rounded-lg font-semibold hover:bg-gray-800 transition-all w-full sm:w-auto"
            >
              + Add Mission
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Filter */}
        <div className="mb-6 space-y-4">
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-2">
              Search Skills by Title
            </label>
            <input
              type="text"
              placeholder="Type skill name..."
              value={skillSearchQuery}
              onChange={(e) => setSkillSearchQuery(e.target.value)}
              className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-gray-700 text-sm font-medium mb-2">
              Filter by Skill
            </label>
            <select
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value)}
              className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
            >
              <option value="">All Skills</option>
              {skills
                .filter((skill) => {
                  if (!skillSearchQuery) return true;
                  const searchLower = skillSearchQuery.toLowerCase().trim();
                  const titleLower = (skill.title || "").toLowerCase();
                  return titleLower.includes(searchLower);
                })
                .map((skill) => (
                  <option key={skill._id} value={skill._id}>
                    {skill.title}
                  </option>
                ))}
            </select>
          </div>
        </div>

        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl p-5 sm:p-8 max-w-2xl w-full border border-gray-200 max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                {editingMission ? "Edit Mission" : "Create New Mission"}
              </h2>

              <div className="flex flex-wrap items-center gap-2 mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setEditorMode("form");
                    setJsonError("");
                  }}
                  className={`px-3 py-1.5 rounded-lg text-sm font-semibold border ${
                    editorMode === "form" ?
                      "bg-gray-900 text-white border-gray-900"
                    : "bg-white text-gray-700 border-gray-200"
                  }`}
                >
                  Form
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditorMode("json");
                    setJsonError("");
                    if (!jsonDraft) {
                      setJsonDraft(
                        JSON.stringify(
                          normalizeMissionPayload(formData),
                          null,
                          2,
                        ),
                      );
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg text-sm font-semibold border ${
                    editorMode === "json" ?
                      "bg-gray-900 text-white border-gray-900"
                    : "bg-white text-gray-700 border-gray-200"
                  }`}
                >
                  JSON
                </button>
                <span className="text-xs text-gray-500 ml-auto">
                  JSON mode: isi payload manual tanpa field.
                </span>
              </div>

              {formLoading ?
                <div className="text-center py-12 text-gray-600">
                  Loading mission...
                </div>
              : <form onSubmit={handleSubmit} className="space-y-4">
                  {editorMode === "json" ?
                    <div className="space-y-3">
                      <label className="block text-gray-700 text-sm font-medium">
                        Mission JSON
                      </label>
                      <textarea
                        rows={14}
                        value={jsonDraft}
                        onChange={(e) => {
                          setJsonDraft(e.target.value);
                          setJsonError("");
                        }}
                        className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 font-mono text-sm focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                        placeholder='{"title":"","description":"","type":"mcq","skillId":"","order":1,"xpReward":50,"difficulty":"medium","content":{},"monster":{"name":"","type":"","health":50,"attack":10,"image":"👾"}}'
                      />
                      {jsonError && (
                        <div className="text-sm text-red-600">{jsonError}</div>
                      )}
                      <p className="text-xs text-gray-500">
                        Field yang didukung: title, description, type, skillId,
                        order, xpReward, difficulty, content, monster.
                      </p>
                    </div>
                  : <>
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
                              setFormData({
                                ...formData,
                                title: e.target.value,
                              })
                            }
                            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                          />
                        </div>

                        <div>
                          <label className="block text-gray-700 text-sm font-medium mb-2">
                            Skill
                          </label>
                          <input
                            type="text"
                            placeholder="Search skill by title..."
                            value={formSkillSearchQuery}
                            onChange={(e) =>
                              setFormSkillSearchQuery(e.target.value)
                            }
                            onFocus={() => {
                              // Clear selection when searching to make dropdown visible
                              if (!formSkillSearchQuery) {
                                setFormData({ ...formData, skillId: "" });
                              }
                            }}
                            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent mb-2"
                          />
                          <select
                            required
                            value={formData.skillId}
                            onChange={(e) => {
                              setFormData({
                                ...formData,
                                skillId: e.target.value,
                              });
                              // Clear search after selection
                              setFormSkillSearchQuery("");
                            }}
                            size={
                              formSkillSearchQuery ?
                                Math.min(
                                  skills.filter((skill) => {
                                    const searchLower = formSkillSearchQuery
                                      .toLowerCase()
                                      .trim();
                                    const titleLower = (
                                      skill.title || ""
                                    ).toLowerCase();
                                    return titleLower.includes(searchLower);
                                  }).length + 1,
                                  8,
                                )
                              : 1
                            }
                            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                          >
                            <option value="">Select Skill</option>
                            {skills
                              .filter((skill) => {
                                if (!formSkillSearchQuery) return true;
                                const searchLower = formSkillSearchQuery
                                  .toLowerCase()
                                  .trim();
                                const titleLower = (
                                  skill.title || ""
                                ).toLowerCase();
                                return titleLower.includes(searchLower);
                              })
                              .map((skill) => (
                                <option key={skill._id} value={skill._id}>
                                  {skill.title}
                                </option>
                              ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-gray-700 text-sm font-medium mb-2">
                          Description
                        </label>
                        <textarea
                          required
                          rows={2}
                          value={formData.description}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              description: e.target.value,
                            })
                          }
                          className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                          <label className="block text-gray-700 text-sm font-medium mb-2">
                            Type
                          </label>
                          <select
                            value={formData.type}
                            onChange={(e) => {
                              const nextType = e.target.value;
                              setFormData({
                                ...formData,
                                type: nextType,
                                content:
                                  nextType === "final_boss" ?
                                    { stages: [createBossStage()] }
                                  : {},
                              });
                            }}
                      className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                    >
                      <option value="mcq">MCQ</option>
                      <option value="writing">Writing</option>
                      <option value="reading">Reading</option>
                      <option value="video">Video (YouTube)</option>
                      <option value="pdf">PDF Slides</option>
                      <option value="coding">Coding</option>
                      <option value="matching">Matching</option>
                      <option value="final_boss">Final Boss</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-gray-700 text-sm font-medium mb-2">
                            Order
                          </label>
                          <input
                            type="number"
                            required
                            value={formData.order}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                order: parseInt(e.target.value),
                              })
                            }
                            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                          />
                        </div>

                        <div>
                          <label className="block text-gray-700 text-sm font-medium mb-2">
                            XP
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
                            Difficulty
                          </label>
                          <select
                            value={formData.difficulty}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                difficulty: e.target.value,
                              })
                            }
                            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                          >
                            <option value="easy">Easy</option>
                            <option value="medium">Medium</option>
                            <option value="hard">Hard</option>
                            <option value="advanced">Advanced</option>
                          </select>
                        </div>
                      </div>

                      <div className="border-t border-white/20 pt-4">
                        <h3 className="text-gray-900 font-semibold mb-4">
                          Mission Content
                        </h3>
                        {renderContentFields()}
                      </div>

                      <div className="border-t border-white/20 pt-4">
                        <h3 className="text-gray-900 font-semibold mb-4">
                          Monster Settings
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-gray-700 text-sm font-medium mb-2">
                              Monster Name
                            </label>
                            <input
                              type="text"
                              required
                              value={formData.monster?.name || ""}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  monster: {
                                    ...formData.monster,
                                    name: e.target.value,
                                  },
                                })
                              }
                              className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                            />
                          </div>
                          <div>
                            <label className="block text-gray-700 text-sm font-medium mb-2">
                              Monster Type
                            </label>
                            <input
                              type="text"
                              required
                              value={formData.monster?.type || ""}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  monster: {
                                    ...formData.monster,
                                    type: e.target.value,
                                  },
                                })
                              }
                              className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                              placeholder="bug, error, logic, etc."
                            />
                          </div>
                          <div>
                            <label className="block text-gray-700 text-sm font-medium mb-2">
                              Health
                            </label>
                            <input
                              type="number"
                              required
                              value={formData.monster?.health || 50}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  monster: {
                                    ...formData.monster,
                                    health: parseInt(e.target.value),
                                  },
                                })
                              }
                              className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                            />
                          </div>
                          <div>
                            <label className="block text-gray-700 text-sm font-medium mb-2">
                              Attack
                            </label>
                            <input
                              type="number"
                              required
                              value={formData.monster?.attack || 10}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  monster: {
                                    ...formData.monster,
                                    attack: parseInt(e.target.value),
                                  },
                                })
                              }
                              className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="block text-gray-700 text-sm font-medium mb-2">
                              Monster Image
                            </label>
                            <div className="flex items-center gap-2 mb-3">
                              <button
                                type="button"
                                onClick={() => setMonsterImageMode("emoji")}
                                className={`px-3 py-1.5 rounded-full text-sm font-semibold border transition ${
                                  monsterImageMode === "emoji" ?
                                    "bg-gray-900 text-white border-gray-900"
                                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                                }`}
                              >
                                Emoji
                              </button>
                              <button
                                type="button"
                                onClick={() => setMonsterImageMode("upload")}
                                className={`px-3 py-1.5 rounded-full text-sm font-semibold border transition ${
                                  monsterImageMode === "upload" ?
                                    "bg-gray-900 text-white border-gray-900"
                                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                                }`}
                              >
                                Upload Image
                              </button>
                            </div>

                            {monsterImageMode === "emoji" ?
                              <input
                                type="text"
                                required
                                value={formData.monster?.image || ""}
                                onChange={(e) =>
                                  setFormData({
                                    ...formData,
                                    monster: {
                                      ...formData.monster,
                                      image: e.target.value,
                                    },
                                  })
                                }
                                className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent text-2xl text-center"
                                placeholder="👾"
                              />
                            : <div className="space-y-3">
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) =>
                                    handleMonsterImageUpload(
                                      e.target.files?.[0],
                                    )
                                  }
                                  className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700"
                                />
                                {monsterUploadError && (
                                  <p className="text-sm text-red-600">
                                    {monsterUploadError}
                                  </p>
                                )}
                                {monsterUploadLoading && (
                                  <p className="text-sm text-gray-600">
                                    Uploading...
                                  </p>
                                )}
                                {formData.monster?.image && (
                                  <div className="flex items-center gap-3">
                                    <img
                                      src={formData.monster.image}
                                      alt="Monster"
                                      className="h-12 w-12 rounded-full object-cover border border-gray-300"
                                    />
                                    <span className="text-xs text-gray-600 truncate">
                                      {formData.monster.image}
                                    </span>
                                  </div>
                                )}
                                <p className="text-xs text-gray-500">
                                  Pilih gambar untuk otomatis upload ke
                                  Cloudinary.
                                </p>
                              </div>
                            }
                          </div>
                        </div>
                      </div>
                    </>
                  }

                  <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mt-6">
                    <button
                      type="submit"
                      className="flex-1 bg-gray-900 text-white py-3 rounded-lg font-semibold hover:bg-gray-800 transition-all"
                    >
                      {editingMission ? "Update" : "Create"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowForm(false);
                        setEditingMission(null);
                        resetForm();
                      }}
                      className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              }
            </div>
          </div>
        )}

        {/* Missions List */}
        {loading ?
          <div className="text-gray-900 text-center text-2xl">Loading...</div>
        : <div className="space-y-4">
            {filteredMissions.map((mission) => (
              <div
                key={mission._id}
                className="bg-white rounded-xl p-4 sm:p-6 border border-gray-200 shadow-sm hover:shadow-md transition-all"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <h3 className="text-lg sm:text-xl font-bold text-gray-900">
                        {mission.title}
                      </h3>
                      <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs font-medium">
                        {mission.skillId.title}
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm mb-3">
                      {mission.description}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium capitalize">
                        {mission.type === "final_boss" ?
                          "Final Boss"
                        : mission.type}
                      </span>
                      <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded text-xs font-medium">
                        Order: {mission.order}
                      </span>
                      <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">
                        {mission.xpReward} XP
                      </span>
                      <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs font-medium capitalize">
                        {mission.difficulty}
                      </span>
                    </div>
                  </div>
                  <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                    <button
                      onClick={() => handleEdit(mission)}
                      className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded font-medium w-full sm:w-auto"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(mission._id)}
                      className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded font-medium w-full sm:w-auto"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        }
      </div>
    </div>
  );
};

export default AdminMissions;
