import { motion } from "framer-motion";
import { Heart, Zap, Shield } from "lucide-react";
import CharacterAvatar from "../../user-personalization/CharacterAvatar";

const BattleVisualization = ({
  userCharacter,
  playerImage,
  monster,
  playerHealth = 100,
  monsterHealth = 100,
  isAttacking = false,
  monsterAttack = false,
  showVictory = false,
  showDefeat = false,
}) => {
  const playerVisual = playerImage;
  const playerIsImage =
    typeof playerVisual === "string" &&
    /^(https?:|data:|blob:|\/)/.test(playerVisual);
  const monsterVisual = monster?.image || monster?.icon || "👹";
  const monsterIsImage =
    typeof monsterVisual === "string" &&
    /^(https?:|data:|blob:|\/)/.test(monsterVisual);

  return (
    <div className="relative w-full h-auto sm:h-full min-h-[230px] sm:min-h-[260px] md:min-h-[300px] bg-gradient-to-br from-[#180a3d] via-[#2b0f66] to-[#120724] rounded-xl overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0">
        <motion.div
          className="absolute w-full h-full"
          animate={{
            backgroundPosition: ["0% 0%", "100% 100%"],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear",
          }}
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(148,163,184,0.16) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-indigo-900/50 via-transparent to-fuchsia-900/40" />
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at center, rgba(9,4,28,0) 0%, rgba(9,4,28,0.7) 70%)",
        }}
      />

      {/* Battle Arena Floor */}
      <div className="absolute bottom-0 w-full h-8 sm:h-10 bg-gradient-to-t from-[#1a0a4a]/70 via-[#1a0a4a]/35 to-transparent" />

      <div className="relative h-full flex flex-row items-center justify-between gap-3 sm:gap-0 px-3 sm:px-6 md:px-8 py-3 sm:py-3">
        {/* Player Side - Left */}
        <div className="flex flex-col items-center gap-2 sm:gap-3 z-10 w-[46%] sm:w-auto">
          {/* Player Health Bar */}
          <div className="bg-gradient-to-b from-slate-950/85 to-slate-900/60 backdrop-blur-sm px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg border border-emerald-400/40 shadow-lg shadow-emerald-500/10 w-full sm:w-auto max-w-[180px] sm:max-w-[190px]">
            <div className="flex items-center gap-2 mb-1.5 sm:mb-2">
              <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-400" />
              <span className="text-slate-100 text-xs sm:text-sm font-bold">Hero</span>
            </div>
            <div className="w-24 sm:w-28 md:w-32 bg-emerald-950/70 rounded-full h-2 sm:h-2.5 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-emerald-400 to-teal-300"
                initial={{ width: "100%" }}
                animate={{ width: `${playerHealth}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <div className="text-center text-[10px] sm:text-xs text-slate-200 mt-1 font-semibold">
              {Math.round(Math.max(0, playerHealth))}/100
            </div>
          </div>

          {/* Player Character */}
          <motion.div
            className="relative"
            animate={
              isAttacking
                ? { x: [0, 40, 0], scale: [1, 1.08, 1] }
                : monsterAttack
                ? { x: [0, -10, 0], rotate: [0, -5, 0] }
                : { y: [0, -6, 0], rotate: [0, 1, 0] }
            }
            transition={
              isAttacking || monsterAttack
                ? { duration: 0.6 }
                : { duration: 2.8, repeat: Infinity, ease: "easeInOut" }
            }
          >
            {playerIsImage ? (
              <div className="transform scale-90 sm:scale-100 md:scale-110">
                <div className="rounded-full ring-4 ring-slate-200/60 shadow-2xl shadow-emerald-500/40 overflow-hidden">
                  <img
                    src={playerVisual}
                    alt="Player"
                    className="h-14 w-14 sm:h-20 sm:w-20 md:h-24 md:w-24 object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </div>
            ) : userCharacter ? (
              <div className="transform scale-90 sm:scale-100 md:scale-110">
                <div className="rounded-full ring-4 ring-slate-200/60 shadow-2xl shadow-emerald-500/40">
                  <CharacterAvatar character={userCharacter} size="md" />
                </div>
              </div>
            ) : (
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-sky-500 to-emerald-500 rounded-full flex items-center justify-center text-lg sm:text-2xl shadow-2xl shadow-emerald-500/50 ring-4 ring-slate-200/60">
                🦸
              </div>
            )}

            {/* Attack effect */}
            {isAttacking && (
              <motion.div
                className="absolute top-1/2 -right-12 -translate-y-1/2"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: [0, 1, 0], scale: [0, 1.5, 0], x: [0, 50] }}
                transition={{ duration: 0.5 }}
              >
                <Zap className="w-8 h-8 text-yellow-400" />
              </motion.div>
            )}
          </motion.div>

          {/* Player Badge */}
          <div className="bg-emerald-400/15 backdrop-blur-sm px-2.5 sm:px-3 py-1 rounded-full border border-emerald-400/40">
            <span className="text-emerald-100 text-[11px] sm:text-xs font-bold flex items-center gap-1">
              <Shield className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              PLAYER
            </span>
          </div>
        </div>

        {/* VS Text - Center */}
        <motion.div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 sm:left-[46%]"
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.8, 1, 0.8],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <div className="text-4xl sm:text-5xl md:text-6xl font-black text-slate-200/70 drop-shadow-[0_6px_18px_rgba(15,23,42,0.7)]">
            VS
          </div>
        </motion.div>

        {/* Monster Side - Right */}
        <div className="flex flex-col items-center gap-2 sm:gap-3 z-10 w-[46%] sm:w-auto">
          {/* Monster Health Bar */}
          <div className="bg-gradient-to-b from-slate-950/85 to-slate-900/60 backdrop-blur-sm px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg border border-rose-400/40 shadow-lg shadow-rose-500/10 w-full sm:w-auto max-w-[180px] sm:max-w-[190px]">
            <div className="flex items-center gap-2 mb-1.5 sm:mb-2">
              <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-400" />
              <span className="text-slate-100 text-xs sm:text-sm font-bold">
                {monster?.name || "Monster"}
              </span>
            </div>
            <div className="w-24 sm:w-28 md:w-32 bg-rose-950/70 rounded-full h-2 sm:h-2.5 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-rose-500 to-amber-400"
                initial={{ width: "100%" }}
                animate={{ width: `${monsterHealth}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <div className="text-center text-[10px] sm:text-xs text-slate-200 mt-1 font-semibold">
              {Math.round(Math.max(0, monsterHealth))}/100
            </div>
          </div>

          {/* Monster Character */}
          <motion.div
            className="relative"
            animate={
              monsterAttack
                ? { x: [0, -40, 0], scale: [1, 1.08, 1] }
                : isAttacking
                ? { x: [0, 10, 0], rotate: [0, 5, 0] }
                : { y: [0, -6, 0], rotate: [0, -1, 0] }
            }
            transition={
              monsterAttack || isAttacking
                ? { duration: 0.6 }
                : { duration: 2.8, repeat: Infinity, ease: "easeInOut" }
            }
          >
            <div className="w-16 h-16 sm:w-24 sm:h-24 md:w-28 md:h-28 bg-gradient-to-br from-rose-600 to-amber-500 rounded-full flex items-center justify-center text-3xl sm:text-5xl shadow-2xl shadow-rose-500/50 ring-4 ring-slate-200/60 overflow-hidden">
              {monsterIsImage ? (
                <img
                  src={monsterVisual}
                  alt={monster?.name || "Boss"}
                  className="h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                monsterVisual
              )}
            </div>

            {/* Attack effect */}
            {monsterAttack && (
              <motion.div
                className="absolute top-1/2 -left-12 -translate-y-1/2"
                initial={{ opacity: 0, scale: 0 }}
                animate={{
                  opacity: [0, 1, 0],
                  scale: [0, 1.5, 0],
                  x: [0, -50],
                }}
                transition={{ duration: 0.5 }}
              >
                <Zap className="w-8 h-8 text-red-400" />
              </motion.div>
            )}
          </motion.div>

          {/* Monster Badge */}
          <div className="bg-rose-400/15 backdrop-blur-sm px-2.5 sm:px-3 py-1 rounded-full border border-rose-400/40">
            <span className="text-rose-100 text-[11px] sm:text-xs font-bold">BOSS</span>
          </div>
        </div>
      </div>

      {/* Victory/Defeat Overlay */}
      {showVictory && (
        <motion.div
          className="absolute inset-0 bg-green-500/20 backdrop-blur-sm flex items-center justify-center z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1, rotate: 360 }}
            transition={{ duration: 0.5 }}
            className="text-8xl"
          >
            🏆
          </motion.div>
        </motion.div>
      )}

      {showDefeat && (
        <motion.div
          className="absolute inset-0 bg-red-500/20 backdrop-blur-sm flex items-center justify-center z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5 }}
            className="text-8xl"
          >
            💀
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default BattleVisualization;
