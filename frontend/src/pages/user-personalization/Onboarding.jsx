import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  User,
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
  SKILL_QUESTIONS,
} from "../../constants/characterOptions";
import { authService } from "../../services";
import { useAuthStore } from "../../store/user-personalization/authStore";

const STEPS = [
  { id: 1, name: "Username", icon: User },
  { id: 2, name: "Skills", icon: Target },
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

  // Step 2: Skills
  const [skillAnswers, setSkillAnswers] = useState({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return username.length >= 3 && username.length <= 30;
      case 2:
        // Check if current question is answered
        const currentQuestion = SKILL_QUESTIONS[currentQuestionIndex];
        return (skillAnswers[currentQuestion?.id] || []).length > 0;
      default:
        return false;
    }
  };

  const isAllQuestionsAnswered = () => {
    return SKILL_QUESTIONS.every(
      (question) => (skillAnswers[question.id] || []).length > 0
    );
  };

  const handleNext = () => {
    if (currentStep === 1 && isStepValid()) {
      setCurrentStep(2);
    } else if (currentStep === 2 && isStepValid()) {
      // Move to next question
      if (currentQuestionIndex < SKILL_QUESTIONS.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
      } else if (isAllQuestionsAnswered()) {
        // All questions answered, complete onboarding
        handleComplete();
      }
    }
  };

  const handleBack = () => {
    if (currentStep === 2 && currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    } else if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setCurrentQuestionIndex(0);
    }
  };

  const handleSkillAnswer = (questionId, answer) => {
    setSkillAnswers((prev) => {
      const current = prev[questionId] || [];
      const isSelected = current.includes(answer);
      const next = isSelected
        ? current.filter((item) => item !== answer)
        : [...current, answer];
      return { ...prev, [questionId]: next };
    });
  };

  const handleComplete = async () => {
    try {
      setLoading(true);

      // Combine all onboarding data
      const interestMap = new Map();
      const personalizationPayload = {};

      SKILL_QUESTIONS.forEach((question) => {
        const selected = skillAnswers[question.id] || [];
        selected.forEach((value) => {
          const option = question.options.find((opt) => opt.value === value);
          if (!option) return;

          if (option.profile) {
            Object.assign(personalizationPayload, option.profile);
          }

          if (Array.isArray(option.skills)) {
            option.skills.forEach((skill) => {
              const rating = option.rating || 3;
              const prev = interestMap.get(skill);
              if (!prev || rating > prev.rating) {
                interestMap.set(skill, { skill, rating });
              }
            });
          }
        });
      });

      const finalInterests = interestMap.size
        ? Array.from(interestMap.values())
        : [
            { skill: "JavaScript", rating: 3 },
            { skill: "HTML", rating: 3 },
            { skill: "CSS", rating: 3 },
          ];

      const onboardingData = {
        username,
        interests: finalInterests,
        personalizationAnswers: {
          ...personalizationPayload,
          interests: finalInterests,
          answers: skillAnswers,
        },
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
      navigate("/");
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
    <div className="min-h-screen bg-gradient-to-br from-sky-100 via-slate-100 to-amber-100 flex items-center justify-center p-4">
      {/* Logout Button */}
      <button
        onClick={handleLogout}
        className="fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-2 bg-white/80 hover:bg-white border border-slate-200 rounded-lg text-slate-700 transition-all group shadow-sm"
      >
        <LogOut className="w-4 h-4 group-hover:text-red-500" />
        <span className="text-sm">Logout</span>
      </button>

      <div className="w-full max-w-4xl">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex justify-between items-center relative">
            {/* Progress Line */}
            <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-200 -translate-y-1/2 -z-10">
              <motion.div
                className="h-full bg-gradient-to-r from-teal-500 to-sky-500"
                initial={{ width: "0%" }}
                animate={{ width: `${((currentStep - 1) / 1) * 100}%` }}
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
                    className={`w-16 h-16 rounded-full flex items-center justify-center border-4 shadow-sm ${
                      isActive
                        ? "bg-gradient-to-r from-teal-500 to-sky-500 border-teal-300"
                        : isCompleted
                        ? "bg-emerald-500 border-emerald-300"
                        : "bg-white border-slate-200"
                    }`}
                    whileHover={{ scale: 1.05 }}
                  >
                    {isCompleted ? (
                      <Check className="w-8 h-8 text-white" />
                    ) : (
                      <Icon
                        className={`w-8 h-8 ${
                          isActive ? "text-white" : "text-slate-500"
                        }`}
                      />
                    )}
                  </motion.div>
                  <span className="mt-2 text-sm font-medium text-slate-700">
                    {step.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Main Content */}
        <motion.div
          className="bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200 p-8 shadow-2xl"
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
                  <h2 className="text-3xl font-bold text-slate-900 mb-2">
                    Choose Your Name
                  </h2>
                  <p className="text-slate-600">
                    Pick a unique username for your adventure
                  </p>
                  <p className="text-sm text-sky-600 mt-2">
                    ✨ This will be your identity in SkillQuest
                  </p>
                  {user?.username?.startsWith("user_") && (
                    <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                      <p className="text-sm text-amber-700">
                        💡 You can change your temporary username below
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Username
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter your username"
                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100"
                    minLength={3}
                    maxLength={30}
                  />
                  <p className="mt-2 text-sm text-slate-500">
                    {username.length}/30 characters (minimum 3)
                  </p>
                </div>
              </motion.div>
            )}

            {/* Step 2: Skill Questions */}
            {currentStep === 2 && (
              <motion.div
                key={`step3-q${currentQuestionIndex}`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold text-slate-900 mb-2">
                    Personalize Your Learning
                  </h2>
                  <p className="text-slate-600">
                    Help us recommend the best skills for you
                  </p>
                  <div className="mt-4 flex items-center justify-center gap-2">
                    {SKILL_QUESTIONS.map((_, index) => (
                      <div
                        key={index}
                        className={`h-2 rounded-full transition-all ${
                          index === currentQuestionIndex
                            ? "w-8 bg-teal-500"
                            : (skillAnswers[SKILL_QUESTIONS[index].id] || [])
                                .length > 0
                            ? "w-2 bg-emerald-400"
                            : "w-2 bg-slate-300"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-slate-500 mt-2">
                    Question {currentQuestionIndex + 1} of {SKILL_QUESTIONS.length}
                  </p>
                </div>

                {SKILL_QUESTIONS[currentQuestionIndex] && (
                  <div className="bg-white rounded-xl p-6 border border-slate-200 flex flex-col">
                    <h3 className="text-xl font-semibold text-slate-900 mb-6">
                      {SKILL_QUESTIONS[currentQuestionIndex].question}
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 flex-1 max-h-[340px] overflow-auto pr-1">
                      {SKILL_QUESTIONS[currentQuestionIndex].options.map((option) => {
                        const selected =
                          (skillAnswers[SKILL_QUESTIONS[currentQuestionIndex].id] || [])
                            .includes(option.value);
                        return (
                        <button
                          key={option.value}
                          onClick={() =>
                            handleSkillAnswer(SKILL_QUESTIONS[currentQuestionIndex].id, option.value)
                          }
                          className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                            selected
                              ? "border-teal-400 bg-teal-50"
                              : "border-slate-200 bg-white hover:border-slate-300"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-slate-700 text-sm">
                              {option.label}
                            </span>
                            {selected && (
                              <Check className="w-5 h-5 text-teal-500" />
                            )}
                          </div>
                        </button>
                      );
                      })}
                    </div>
                  </div>
                )}

                {isAllQuestionsAnswered() && currentQuestionIndex === SKILL_QUESTIONS.length - 1 && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-emerald-700">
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
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center mt-8 pt-6 border-t border-slate-200">
            <button
              onClick={handleBack}
              disabled={currentStep === 1 && currentQuestionIndex === 0}
              className={`flex items-center gap-2 px-5 py-3 rounded-lg font-medium transition-all w-full sm:w-auto justify-center sm:justify-start ${
                currentStep === 1 && currentQuestionIndex === 0
                  ? "opacity-50 cursor-not-allowed text-slate-400"
                  : "text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200"
              }`}
            >
              <ChevronLeft className="w-5 h-5" />
              Back
            </button>

            <div className="flex items-center justify-center gap-2 text-sm text-slate-500 order-first sm:order-none">
              {currentStep === 1 ? (
                `Step ${currentStep} of ${STEPS.length}`
              ) : (
                `Question ${currentQuestionIndex + 1} of ${SKILL_QUESTIONS.length}`
              )}
            </div>

            <button
              onClick={handleNext}
              disabled={!isStepValid() || loading}
              className={`flex items-center gap-2 px-5 py-3 rounded-lg font-medium transition-all w-full sm:w-auto justify-center sm:justify-end ${
                !isStepValid() || loading
                  ? "opacity-50 cursor-not-allowed bg-slate-200 text-slate-400"
                  : "bg-gradient-to-r from-teal-500 to-sky-500 hover:from-teal-400 hover:to-sky-400 text-white"
              }`}
            >
              {loading ? (
                "Processing..."
              ) : currentStep === 2 && currentQuestionIndex === SKILL_QUESTIONS.length - 1 && isAllQuestionsAnswered() ? (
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
