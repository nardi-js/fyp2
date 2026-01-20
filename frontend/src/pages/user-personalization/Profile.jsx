import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import {
  Trophy,
  Zap,
  Heart,
  Shield,
  Sword,
  Crown,
  Award,
  Star,
  Target,
  Flame,
  Medal,
  Gem,
  Camera,
  Upload,
  Palette,
} from "lucide-react";
import { userService } from "../../services";
import { cacheManager } from "../../lib/cache";
import CharacterAvatar from "../../components/user-personalization/CharacterAvatar";
import toast from "react-hot-toast";
import { useAuthStore } from "../../store/user-personalization/authStore";

const Profile = () => {
  const updateUser = useAuthStore((state) => state.updateUser);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      // Try cached data first
      const cached = cacheManager.get("profile");
      if (cached) {
        setProfile(cached);
        setLoading(false);

        // Update in background
        const data = await userService.getProfile();
        setProfile(data.user);
        cacheManager.set("profile", data.user);
      } else {
        const data = await userService.getProfile();
        setProfile(data.user);
        cacheManager.set("profile", data.user);
        setLoading(false);
      }
    } catch (error) {
      toast.error("Failed to load profile");
      setLoading(false);
    }
  };

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size should be less than 5MB");
      return;
    }

    // Upload image
    setUploading(true);
    try {
      // Convert to base64
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result;
        setPreviewImage(base64String);

        try {
          const data = await userService.updateProfileImage({
            profileImage: base64String,
          });
          setProfile(data.user);
          cacheManager.set("profile", data.user);
          // Update auth store so sidebar reflects the change immediately
          updateUser({ profileImage: data.user.profileImage });
          toast.success("Profile picture updated successfully!");
          setPreviewImage(null);
        } catch (error) {
          toast.error(
            error.response?.data?.message || "Failed to upload image",
          );
          setPreviewImage(null);
        } finally {
          setUploading(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      toast.error("Failed to process image");
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-slate-900 via-teal-600 to-sky-600 bg-clip-text text-transparent">
          Profile
        </h1>
        <p className="text-slate-700">
          View your stats and achievements
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1 h-full"
        >
          <div className="game-card p-6 rounded-2xl h-full flex flex-col relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-teal-400 via-sky-400 to-indigo-400" />
            <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-sky-200/40 blur-2xl" />
            {/* Title Header with RPG Icons */}
            <div className="flex items-center gap-2 mb-6">
              <Shield className="w-5 h-5 text-sky-500" />
              <h3 className="text-xl font-bold text-slate-900">
                Hero Profile
              </h3>
              <Sword className="w-5 h-5 text-teal-500" />
            </div>

            {/* Avatar Section */}
            <div className="text-center mb-6">
              <div className="relative inline-block group">
                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />

                {/* Avatar */}
                <div
                  className="w-28 h-28 bg-gradient-to-br from-teal-500 to-sky-500 rounded-full flex items-center justify-center text-4xl font-bold mx-auto cursor-pointer relative overflow-hidden ring-4 ring-white/80 shadow-xl"
                  onClick={handleImageClick}
                >
                  {previewImage || profile?.profileImage ?
                    <img
                      src={previewImage || profile?.profileImage}
                      alt={profile?.username}
                      className="w-full h-full object-cover"
                    />
                  : <span className="text-white">
                      {profile?.username?.charAt(0).toUpperCase()}
                    </span>
                  }

                  {/* Upload overlay on hover */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    {uploading ?
                      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-white"></div>
                    : <Camera className="w-8 h-8 text-white" />}
                  </div>
                </div>

                {/* Crown for high level */}
                {profile?.level >= 5 && (
                  <Crown className="w-6 h-6 text-game-gold absolute -top-2 left-1/2 -translate-x-1/2" />
                )}

                {/* Upload button badge */}
                <button
                  onClick={handleImageClick}
                  disabled={uploading}
                  className="absolute bottom-0 right-0 bg-gradient-to-r from-teal-500 to-sky-500 rounded-full p-2 shadow-lg hover:shadow-xl transition-shadow disabled:opacity-50 ring-2 ring-white"
                >
                  <Upload className="w-4 h-4 text-white" />
                </button>
              </div>
              <h2 className="text-xl font-bold mt-3 mb-1">
                {profile?.username}
              </h2>
              <p className="text-slate-600 text-sm">
                {profile?.email}
              </p>
            </div>

            {/* Stats */}
            <div className="space-y-3 flex-grow flex flex-col justify-end">
              <div className="p-3 bg-white/90 rounded-lg border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">⚔️</span>
                    <span className="text-slate-700">Level</span>
                  </div>
                  <span className="font-bold text-sky-600">
                    {profile?.level}
                  </span>
                </div>
              </div>
              <div className="p-3 bg-white/90 rounded-lg border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">⭐</span>
                    <span className="text-slate-700">Total XP</span>
                  </div>
                  <span className="font-bold text-amber-600">
                    {profile?.totalXP}
                  </span>
                </div>
              </div>
              <div className="p-3 bg-white/90 rounded-lg border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">🔥</span>
                    <span className="text-slate-700">Streak</span>
                  </div>
                  <span className="font-bold text-orange-500">
                    {profile?.streak} days
                  </span>
                </div>
              </div>
            </div>

            {/* Character Customization */}
            {profile?.character && (
              <div className="mt-4 p-4 bg-gradient-to-br from-teal-50 to-sky-50 rounded-xl border border-teal-200 shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                  <Palette className="w-4 h-4 text-teal-500" />
                  <h4 className="text-sm font-bold text-slate-800">
                    My Character
                  </h4>
                </div>
                <CharacterAvatar
                  character={profile.character}
                  size="sm"
                  showDetails={true}
                />
              </div>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2 h-full"
        >
          <div className="game-card p-6 rounded-2xl h-full relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-300 via-sky-300 to-teal-300" />
            <div className="absolute -left-12 -top-12 h-32 w-32 rounded-full bg-amber-100/60 blur-2xl" />
            {/* Title Header with RPG Icons */}
            <div className="flex items-center gap-2 mb-6">
              <Trophy className="w-5 h-5 text-game-gold" />
              <h3 className="text-xl font-bold text-slate-900">
                Statistics
              </h3>
              <Zap className="w-5 h-5 text-sky-500" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-white/90 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3 mb-2">
                  <Trophy className="w-5 h-5 text-game-gold" />
                  <span className="text-slate-700">Achievements</span>
                </div>
                <p className="text-2xl font-bold text-slate-900">
                  {profile?.achievements?.length || 0}
                </p>
              </div>
              <div className="p-4 bg-white/90 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3 mb-2">
                  <Zap className="w-5 h-5 text-sky-500" />
                  <span className="text-slate-700">Active Skills</span>
                </div>
                <p className="text-2xl font-bold text-slate-900">
                  {profile?.activeSkills?.length || 0}
                </p>
              </div>
              <div className="p-4 bg-white/90 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3 mb-2">
                  <Trophy className="w-5 h-5 text-emerald-500" />
                  <span className="text-slate-700">Completed Skills</span>
                </div>
                <p className="text-2xl font-bold text-slate-900">
                  {profile?.completedSkills?.length || 0}
                </p>
              </div>
              <div className="p-4 bg-white/90 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3 mb-2">
                  <Heart className="w-5 h-5 text-red-400" />
                  <span className="text-slate-700">Health</span>
                </div>
                <p className="text-2xl font-bold text-slate-900">
                  {profile?.darah}/{profile?.maxDarah}
                </p>
              </div>
            </div>

            {/* Achievements Section - Combined Badge & Achievement System */}
            <div className="mt-6 pt-6 border-t border-slate-200">
              <div className="flex items-center gap-2 mb-4">
                <Trophy className="w-5 h-5 text-game-gold" />
                <h4 className="text-lg font-bold">Achievements</h4>
                <span className="text-sm text-slate-500">
                  (
                  {profile?.allAchievements?.filter((a) => a.isEarned).length ||
                    0}
                  /{profile?.allAchievements?.length || 0})
                </span>
              </div>

              <div className="grid grid-cols-4 md:grid-cols-6 gap-3 bg-white/70 border border-slate-200 rounded-2xl p-4">
                {profile?.allAchievements?.map((achievement) => (
                  <motion.div
                    key={achievement._id}
                    whileHover={{ scale: 1.1 }}
                    className="relative group"
                  >
                    <div
                      className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl transition-all ${
                        achievement.isEarned ?
                          `bg-gradient-to-br ${achievement.color} shadow-lg`
                        : "bg-slate-100 grayscale opacity-40"
                      }`}
                    >
                      {achievement.icon}
                    </div>

                    {/* Tooltip */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 whitespace-nowrap">
                      <p className="text-sm font-semibold text-white">
                        {achievement.title}
                      </p>
                      <p className="text-xs text-slate-300">
                        {achievement.description}
                      </p>
                      {!achievement.isEarned && (
                        <>
                          <p className="text-xs text-sky-300 mt-1">
                            🔒 Locked
                          </p>
                          <div className="flex items-center gap-1 mt-1">
                            <div className="w-20 bg-white/10 rounded-full h-1.5">
                              <div
                                className="bg-sky-500 h-1.5 rounded-full transition-all"
                                style={{ width: `${achievement.progress}%` }}
                              />
                            </div>
                            <span className="text-xs text-slate-300">
                              {achievement.currentValue}/
                              {achievement.requirement}
                            </span>
                          </div>
                        </>
                      )}
                      {achievement.isEarned && (
                        <p className="text-xs text-green-400 mt-1">
                          +{achievement.xpReward} XP
                        </p>
                      )}
                    </div>

                    {/* Earned indicator */}
                    {achievement.isEarned && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center"
                      >
                        <span className="text-xs">✓</span>
                      </motion.div>
                    )}

                    {/* Category badge */}
                    {achievement.isEarned && (
                      <div className="absolute -bottom-1 -right-1">
                        <div
                          className={`w-4 h-4 rounded-full flex items-center justify-center text-xs ${
                            achievement.category === "diamond" ? "bg-cyan-400"
                          : achievement.category === "platinum" ?
                            "bg-sky-400"
                            : achievement.category === "gold" ? "bg-yellow-400"
                            : achievement.category === "silver" ? "bg-gray-300"
                            : "bg-orange-600"
                          }`}
                        >
                          {achievement.category === "diamond" ?
                            "💎"
                          : achievement.category === "platinum" ?
                            "⭐"
                          : achievement.category === "gold" ?
                            "🥇"
                          : achievement.category === "silver" ?
                            "🥈"
                          : "🥉"}
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Profile;
