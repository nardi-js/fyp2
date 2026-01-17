import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  User,
  Palette,
  Target,
  ChevronRight,
  ChevronLeft,
  Check,
  Sparkles,
  LogOut,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  CHARACTER_BODIES,
  HAIR_STYLES,
  SKIN_COLORS,
  CLOTHES_STYLES,
  SKILL_QUESTIONS,
} from "../../constants/characterOptions";
import { authService } from "../../services";
import { useAuthStore } from "../../store/user-personalization/authStore";

const STEPS = [
  { id: 1, name: "Username", icon: User },
  { id: 2, name: "Character", icon: Palette },
  { id: 3, name: "Skills", icon: Target },
];

const Onboarding = () => {
  const navigate = useNavigate();
  const { user, setAuth, logout } = useAuthStore();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/welcome");
  };

  // Step 1: Username
  const [username, setUsername] = useState(user?.username || "");

  // Step 2: Character
  const [character, setCharacter] = useState({
    body: "warrior",
    hair: "short",
    skinColor: "#F5D0A9",
    clothes: "basic",
  });

  // Step 3: Skills
  const [skillAnswers, setSkillAnswers] = useState({});
  const [interests, setInterests] = useState([]);

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return username.length >= 3 && username.length <= 30;
      case 2:
        return true; // Character always has defaults
      case 3:
        return Object.keys(skillAnswers).length === SKILL_QUESTIONS.length;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (isStepValid()) {
      if (currentStep < 3) {
        setCurrentStep(currentStep + 1);
      } else {
        handleComplete();
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkillAnswer = (questionId, answer) => {
    setSkillAnswers((prev) => ({
      ...prev,
      [questionId]: answer,
    }));

    // Process skills from answers
    const question = SKILL_QUESTIONS.find((q) => q.id === questionId);
    const selectedOption = question.options.find((opt) => opt.value === answer);

    if (selectedOption?.skills && selectedOption.skills.length > 0) {
      const newInterests = selectedOption.skills.map((skill) => ({
        skill,
        rating: selectedOption.rating || 3,
      }));

      setInterests((prev) => {
        const filtered = prev.filter(
          (interest) => !newInterests.find((ni) => ni.skill === interest.skill)
        );
        return [...filtered, ...newInterests];
      });
    }
  };

  const handleComplete = async () => {
    try {
      setLoading(true);

      // Combine all onboarding data
      const onboardingData = {
        username,
        character,
        interests:
          interests.length > 0
            ? interests
            : [
                { skill: "JavaScript", rating: 3 },
                { skill: "HTML", rating: 3 },
                { skill: "CSS", rating: 3 },
              ],
        hasCompletedOnboarding: true,
      };

      console.log("Sending onboarding data:", onboardingData);

      // Call API to complete onboarding
      const response = await authService.completeOnboarding(onboardingData);

      console.log("Onboarding response:", response);

      // Validate response
      if (!response || !response.user || !response.token) {
        throw new Error("Invalid response from server");
      }

      // Update auth store with correct parameter order (user, token)
      setAuth(response.user, response.token);

      toast.success("🎉 Welcome to SkillQuest! Let's start your journey!");
      navigate("/dashboard");
    } catch (error) {
      console.error("Onboarding error:", error);
      console.error("Error details:", error.response?.data);
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Failed to complete onboarding"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      {/* Logout Button */}
      <button
        onClick={handleLogout}
        className="fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-2 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-600 rounded-lg text-white transition-all group"
      >
        <LogOut className="w-4 h-4 group-hover:text-red-400" />
        <span className="text-sm">Logout</span>
      </button>

      <div className="w-full max-w-4xl">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex justify-between items-center relative">
            {/* Progress Line */}
            <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-700 -translate-y-1/2 -z-10">
              <motion.div
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                initial={{ width: "0%" }}
                animate={{ width: `${((currentStep - 1) / 2) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>

            {STEPS.map((step) => {
              const Icon = step.icon;
              const isActive = currentStep === step.id;
              const isCompleted = currentStep > step.id;

              return (
                <div key={step.id} className="flex flex-col items-center">
                  <motion.div
                    className={`w-16 h-16 rounded-full flex items-center justify-center border-4 ${
                      isActive
                        ? "bg-gradient-to-r from-indigo-600 to-purple-600 border-indigo-400"
                        : isCompleted
                        ? "bg-green-600 border-green-400"
                        : "bg-slate-800 border-slate-600"
                    }`}
                    whileHover={{ scale: 1.05 }}
                  >
                    {isCompleted ? (
                      <Check className="w-8 h-8 text-white" />
                    ) : (
                      <Icon className="w-8 h-8 text-white" />
                    )}
                  </motion.div>
                  <span className="mt-2 text-sm font-medium text-white">
                    {step.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Main Content */}
        <motion.div
          className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 p-8 shadow-2xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <AnimatePresence mode="wait">
            {/* Step 1: Username */}
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold text-white mb-2">
                    Choose Your Name
                  </h2>
                  <p className="text-slate-400">
                    Pick a unique username for your adventure
                  </p>
                  <p className="text-sm text-indigo-400 mt-2">
                    ✨ This will be your identity in SkillQuest
                  </p>
                  {user?.username?.startsWith("user_") && (
                    <div className="mt-3 p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg">
                      <p className="text-sm text-amber-300">
                        💡 You can change your temporary username below
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Username
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter your username"
                    className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                    minLength={3}
                    maxLength={30}
                  />
                  <p className="mt-2 text-sm text-slate-400">
                    {username.length}/30 characters (minimum 3)
                  </p>
                </div>
              </motion.div>
            )}

            {/* Step 2: Character Design */}
            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold text-white mb-2">
                    Design Your Character
                  </h2>
                  <p className="text-slate-400">
                    Customize your hero's appearance
                  </p>
                </div>

                {/* Character Preview */}
                <div className="bg-slate-900/50 rounded-xl p-6 mb-6 flex justify-center">
                  <div className="text-center">
                    <div className="text-8xl mb-4">
                      {
                        CHARACTER_BODIES.find((b) => b.id === character.body)
                          ?.icon
                      }
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-slate-400 text-sm">Hair:</span>
                        <span className="text-white font-medium">
                          {
                            HAIR_STYLES.find((h) => h.id === character.hair)
                              ?.name
                          }
                        </span>
                      </div>
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-slate-400 text-sm">Skin:</span>
                        <div
                          className="w-6 h-6 rounded-full border-2 border-white"
                          style={{ backgroundColor: character.skinColor }}
                        />
                      </div>
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-slate-400 text-sm">Outfit:</span>
                        <span className="text-white font-medium">
                          {
                            CLOTHES_STYLES.find(
                              (c) => c.id === character.clothes
                            )?.name
                          }
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Body Type */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">
                    Character Type
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {CHARACTER_BODIES.map((body) => (
                      <button
                        key={body.id}
                        onClick={() =>
                          setCharacter({ ...character, body: body.id })
                        }
                        className={`p-4 rounded-lg border-2 transition-all ${
                          character.body === body.id
                            ? "border-indigo-500 bg-indigo-500/20"
                            : "border-slate-600 bg-slate-900/30 hover:border-slate-500"
                        }`}
                      >
                        <div className="text-4xl mb-2">{body.icon}</div>
                        <div className="text-sm font-medium text-white">
                          {body.name}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Hair Style */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">
                    Hair Style
                  </label>
                  <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
                    {HAIR_STYLES.map((hair) => (
                      <button
                        key={hair.id}
                        onClick={() =>
                          setCharacter({ ...character, hair: hair.id })
                        }
                        className={`p-4 rounded-lg border-2 transition-all ${
                          character.hair === hair.id
                            ? "border-indigo-500 bg-indigo-500/20"
                            : "border-slate-600 bg-slate-900/30 hover:border-slate-500"
                        }`}
                      >
                        <div className="text-3xl mb-1">{hair.emoji}</div>
                        <div className="text-xs text-white">{hair.name}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Skin Color */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">
                    Skin Color
                  </label>
                  <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                    {SKIN_COLORS.map((skin) => (
                      <button
                        key={skin.id}
                        onClick={() =>
                          setCharacter({ ...character, skinColor: skin.color })
                        }
                        className={`p-4 rounded-lg border-2 transition-all ${
                          character.skinColor === skin.color
                            ? "border-indigo-500 bg-indigo-500/20"
                            : "border-slate-600 bg-slate-900/30 hover:border-slate-500"
                        }`}
                      >
                        <div
                          className="w-full h-12 rounded-md mb-2"
                          style={{ backgroundColor: skin.color }}
                        />
                        <div className="text-xs text-white">{skin.name}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Clothes */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">
                    Outfit
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {CLOTHES_STYLES.map((clothes) => (
                      <button
                        key={clothes.id}
                        onClick={() =>
                          setCharacter({ ...character, clothes: clothes.id })
                        }
                        className={`p-4 rounded-lg border-2 transition-all ${
                          character.clothes === clothes.id
                            ? "border-indigo-500 bg-indigo-500/20"
                            : "border-slate-600 bg-slate-900/30 hover:border-slate-500"
                        }`}
                      >
                        <div className="text-3xl mb-2">{clothes.emoji}</div>
                        <div className="text-sm font-medium text-white">
                          {clothes.name}
                        </div>
                        <div className="text-xs text-slate-400 mt-1">
                          {clothes.description}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 3: Skill Questions */}
            {currentStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold text-white mb-2">
                    Personalize Your Learning
                  </h2>
                  <p className="text-slate-400">
                    Help us recommend the best skills for you
                  </p>
                </div>

                <div className="space-y-6">
                  {SKILL_QUESTIONS.map((question) => (
                    <div
                      key={question.id}
                      className="bg-slate-900/50 rounded-xl p-6 border border-slate-700"
                    >
                      <h3 className="text-lg font-semibold text-white mb-4">
                        {question.question}
                      </h3>
                      <div className="space-y-2">
                        {question.options.map((option) => (
                          <button
                            key={option.value}
                            onClick={() =>
                              handleSkillAnswer(question.id, option.value)
                            }
                            className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                              skillAnswers[question.id] === option.value
                                ? "border-indigo-500 bg-indigo-500/20"
                                : "border-slate-600 bg-slate-800/30 hover:border-slate-500"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-white">{option.label}</span>
                              {skillAnswers[question.id] === option.value && (
                                <Check className="w-5 h-5 text-indigo-400" />
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {isStepValid() && (
                  <div className="bg-green-900/20 border border-green-500/30 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-green-400">
                      <Sparkles className="w-5 h-5" />
                      <span className="font-medium">
                        Great! We'll personalize your experience based on your
                        answers.
                      </span>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="flex justify-between items-center mt-8 pt-6 border-t border-slate-700">
            <button
              onClick={handleBack}
              disabled={currentStep === 1}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
                currentStep === 1
                  ? "opacity-50 cursor-not-allowed text-slate-500"
                  : "text-white bg-slate-700 hover:bg-slate-600"
              }`}
            >
              <ChevronLeft className="w-5 h-5" />
              Back
            </button>

            <div className="flex items-center gap-2 text-sm text-slate-400">
              Step {currentStep} of {STEPS.length}
            </div>

            <button
              onClick={handleNext}
              disabled={!isStepValid() || loading}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
                !isStepValid() || loading
                  ? "opacity-50 cursor-not-allowed bg-slate-700 text-slate-500"
                  : "bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white"
              }`}
            >
              {loading ? (
                "Processing..."
              ) : currentStep === 3 ? (
                <>
                  Complete
                  <Sparkles className="w-5 h-5" />
                </>
              ) : (
                <>
                  Next
                  <ChevronRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Onboarding;
