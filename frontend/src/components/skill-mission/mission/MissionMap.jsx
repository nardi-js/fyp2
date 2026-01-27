import { motion } from "framer-motion";
import { Trophy, Skull, MapPin, Lock, CheckCircle, Play } from "lucide-react";
import CharacterAvatar from "../../user-personalization/CharacterAvatar";

const MissionMap = ({
  missions = [],
  currentMissionIndex = 0,
  userCharacter,
  onMissionClick,
  onMissionDoubleClick,
  selectedMissionIndex = null,
}) => {
  const completedCount = missions.reduce((count, mission, index) => {
    const status =
      mission.status ||
      (index < currentMissionIndex ? "completed" : "locked");
    return status === "completed" ? count + 1 : count;
  }, 0);

  return (
    <div className="relative w-full min-h-full bg-gradient-to-b from-sky-200 via-slate-100 to-amber-100 rounded-xl p-4 sm:p-6">
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage: "url('/picture/Background1.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center top",
          backgroundRepeat: "no-repeat",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-sky-200/70 via-white/20 to-amber-100/70" />

      <div className="relative z-10">
        <div className="mb-5 inline-flex items-center gap-2 bg-white/95 backdrop-blur-sm px-3 py-2 sm:px-4 rounded-lg shadow-lg border border-slate-200">
          <Trophy className="w-5 h-5 text-amber-700" />
          <span className="font-bold text-slate-900">
            Progress: {completedCount}/{missions.length}
          </span>
        </div>

        <div className="space-y-4 pb-4">
        {missions.map((mission, index) => {
          const resolvedStatus =
            mission.status ||
            (index < currentMissionIndex
              ? "completed"
              : index === currentMissionIndex
              ? "available"
              : "locked");
          const isCompleted = resolvedStatus === "completed";
          const isLocked = resolvedStatus === "locked";
          const isCurrent =
            resolvedStatus === "in_progress" ||
            (!isCompleted && !isLocked && index === currentMissionIndex);
          const isSelected = selectedMissionIndex === index;
          const isClickable = !isLocked || isCompleted || isCurrent;
          const isFinalBoss = mission.type === "final_boss";
          const bossVisual =
            mission.monster?.image || mission.monster?.icon || "👹";
          const bossIsImage =
            typeof bossVisual === "string" &&
            /^(https?:|data:|blob:|\/)/.test(bossVisual);
          const cardToneClass = isFinalBoss
            ? "bg-gradient-to-r from-rose-50/95 via-red-50/90 to-orange-50/90"
            : "bg-white/90";
          const cardBorderClass = isFinalBoss
            ? isSelected
              ? "border-red-400 ring-2 ring-red-300"
              : isCompleted
              ? "border-red-300"
              : isCurrent
              ? "border-red-300"
              : "border-red-200"
            : isSelected
            ? "border-sky-400 ring-2 ring-sky-300"
            : isCompleted
            ? "border-emerald-200"
            : isCurrent
            ? "border-sky-300"
            : "border-slate-200";
          const titleToneClass = isFinalBoss
            ? "text-red-900"
            : "text-slate-900";
          const typePillClasses = isFinalBoss
            ? "bg-red-100 text-red-700 border border-red-200"
            : "bg-sky-100 text-sky-700";
          const typeLabel = isFinalBoss
            ? "FINAL BOSS"
            : mission.type?.toUpperCase();

          return (
            <motion.div
              key={mission._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`relative rounded-xl border-2 shadow-lg transition-all ${cardToneClass} ${cardBorderClass} ${
                isClickable ? "cursor-pointer hover:-translate-y-1" : "opacity-70"
              }`}
              onClick={() =>
                isClickable && onMissionClick?.(index, mission)
              }
              onDoubleClick={() =>
                isClickable && onMissionDoubleClick?.(index, mission)
              }
            >
              <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:gap-4 md:p-5">
                <div className="flex w-full items-center justify-between sm:w-auto sm:flex-col sm:items-start sm:justify-start">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl text-lg font-bold shadow-md ${
                      isFinalBoss
                        ? "bg-gradient-to-br from-red-600 via-rose-500 to-orange-500 text-white"
                        : isCompleted
                        ? "bg-emerald-600 text-white"
                        : isCurrent
                        ? "bg-sky-600 text-white"
                        : isLocked
                        ? "bg-slate-300 text-slate-700"
                        : "bg-amber-500 text-white"
                    } ${isFinalBoss ? "relative overflow-hidden" : ""}`}
                  >
                    {isFinalBoss ? (
                      bossIsImage ? (
                        <img
                          src={bossVisual}
                          alt={mission.monster?.name || "Final Boss"}
                          className="h-9 w-9 rounded-lg object-cover"
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <span className="text-2xl">{bossVisual}</span>
                      )
                    ) : isCompleted ? (
                      <CheckCircle className="w-6 h-6" />
                    ) : isLocked ? (
                      <Lock className="w-5 h-5" />
                    ) : (
                      index + 1
                    )}
                    {isFinalBoss && (isCompleted || isLocked) && (
                      <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-white shadow">
                        {isCompleted ? (
                          <CheckCircle className="h-3 w-3 text-emerald-600" />
                        ) : (
                          <Lock className="h-3 w-3 text-slate-500" />
                        )}
                      </span>
                    )}
                  </div>
                  <div className="sm:hidden flex items-center gap-3 shrink-0">
                    <span className="text-xs font-semibold text-amber-600 bg-amber-100 px-2 py-1 rounded-full shrink-0">
                      +{mission.xpReward || 100} XP
                    </span>
                    {isCurrent && (
                      <div className="flex items-center gap-2">
                        {userCharacter && (
                          <MapPin className="w-5 h-5 text-sky-600" />
                        )}
                        <Play className="w-6 h-6 text-sky-600" />
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex-1">
                  <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
                    <h3 className={`text-base md:text-lg font-bold ${titleToneClass} sm:flex-1 sm:min-w-0 break-words`}>
                      {mission.title}
                    </h3>
                    <span className="hidden sm:inline-flex shrink-0 text-xs font-semibold text-amber-600 bg-amber-100 px-2 py-1 rounded-full w-fit">
                      +{mission.xpReward || 100} XP
                    </span>
                  </div>

                  <p className="text-sm text-slate-600 mt-1 line-clamp-2">
                    {mission.description || "Complete this mission to advance."}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1">
                      {resolvedStatus === "locked"
                        ? "Locked"
                        : resolvedStatus === "completed"
                        ? "Completed"
                        : resolvedStatus === "in_progress"
                        ? "Current"
                        : "Available"}
                    </span>
                    {mission.type && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-1 ${typePillClasses}`}
                      >
                        {isFinalBoss && <Skull className="h-3 w-3" />}
                        {typeLabel}
                      </span>
                    )}
                    {mission.difficulty && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-1 text-emerald-700">
                        {mission.difficulty}
                      </span>
                    )}
                  </div>
                </div>

                <div className="hidden sm:flex items-center justify-between sm:justify-start sm:gap-3">
                  {isCurrent && userCharacter && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-sky-700" />
                      <CharacterAvatar
                        character={userCharacter}
                        size="xs"
                        className="ring-2 ring-sky-500 ring-offset-2 shadow-lg"
                      />
                    </div>
                  )}

                  {isCurrent && (
                    <div className="flex items-center">
                      <Play className="w-6 h-6 text-sky-600" />
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}

        </div>
      </div>
    </div>
  );
};

export default MissionMap;
