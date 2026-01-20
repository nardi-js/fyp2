import { motion } from "framer-motion";
import { Heart, Zap, Shield } from "lucide-react";
import CharacterAvatar from "../../user-personalization/CharacterAvatar";

const BattleVisualization = ({
  userCharacter,
  monster,
  playerHealth = 100,
  monsterHealth = 100,
  isAttacking = false,
  monsterAttack = false,
  showVictory = false,
  showDefeat = false,
}) => {
  return (
    <div className="relative w-full h-full min-h-[320px] sm:min-h-[380px] md:min-h-[400px] bg-gradient-to-b from-purple-900 via-indigo-900 to-purple-800 rounded-xl overflow-hidden">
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
              "radial-gradient(circle, rgba(139,92,246,0.1) 1px, transparent 1px)",
            backgroundSize: "50px 50px",
          }}
        />
      </div>

      {/* Battle Arena Floor */}
      <div className="absolute bottom-0 w-full h-24 bg-gradient-to-t from-purple-950/80 to-transparent" />

      <div className="relative h-full flex items-center justify-between px-4 sm:px-6 md:px-8 py-4 sm:py-6">
        {/* Player Side - Left */}
        <div className="flex flex-col items-center gap-3 sm:gap-4 z-10">
          {/* Player Health Bar */}
          <div className="bg-gray-900/50 backdrop-blur-sm px-3 sm:px-4 py-2 rounded-lg border border-green-500/30">
            <div className="flex items-center gap-2 mb-2">
              <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-400" />
              <span className="text-white text-xs sm:text-sm font-bold">Hero</span>
            </div>
            <div className="w-24 sm:w-28 md:w-32 bg-gray-800 rounded-full h-2.5 sm:h-3 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-green-500 to-emerald-400"
                initial={{ width: "100%" }}
                animate={{ width: `${playerHealth}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <div className="text-center text-[11px] sm:text-xs text-white mt-1 font-semibold">
              {Math.max(0, playerHealth)}/100
            </div>
          </div>

          {/* Player Character */}
          <motion.div
            className="relative"
            animate={
              isAttacking
                ? {
                    x: [0, 40, 0],
                    scale: [1, 1.1, 1],
                  }
                : monsterAttack
                ? {
                    x: [0, -10, 0],
                    rotate: [0, -5, 0],
                  }
                : {}
            }
            transition={{ duration: 0.6 }}
          >
            {userCharacter ? (
              <div className="transform scale-110 sm:scale-125 md:scale-150">
                <CharacterAvatar
                  character={userCharacter}
                  size="md"
                  className="ring-4 ring-green-400/50 shadow-2xl shadow-green-500/50"
                />
              </div>
            ) : (
              <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-3xl sm:text-4xl shadow-2xl shadow-blue-500/50">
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
          <div className="bg-green-500/20 backdrop-blur-sm px-2.5 sm:px-3 py-1 rounded-full border border-green-400/50">
            <span className="text-green-300 text-[11px] sm:text-xs font-bold flex items-center gap-1">
              <Shield className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              PLAYER
            </span>
          </div>
        </div>

        {/* VS Text - Center */}
        <motion.div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.7, 1, 0.7],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <div className="text-4xl sm:text-5xl md:text-6xl font-black text-white/20">VS</div>
        </motion.div>

        {/* Monster Side - Right */}
        <div className="flex flex-col items-center gap-3 sm:gap-4 z-10">
          {/* Monster Health Bar */}
          <div className="bg-gray-900/50 backdrop-blur-sm px-3 sm:px-4 py-2 rounded-lg border border-red-500/30">
            <div className="flex items-center gap-2 mb-2">
              <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-400" />
              <span className="text-white text-xs sm:text-sm font-bold">
                {monster?.name || "Monster"}
              </span>
            </div>
            <div className="w-24 sm:w-28 md:w-32 bg-gray-800 rounded-full h-2.5 sm:h-3 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-red-500 to-orange-400"
                initial={{ width: "100%" }}
                animate={{ width: `${monsterHealth}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <div className="text-center text-[11px] sm:text-xs text-white mt-1 font-semibold">
              {Math.max(0, monsterHealth)}/100
            </div>
          </div>

          {/* Monster Character */}
          <motion.div
            className="relative"
            animate={
              monsterAttack
                ? {
                    x: [0, -40, 0],
                    scale: [1, 1.1, 1],
                  }
                : isAttacking
                ? {
                    x: [0, 10, 0],
                    rotate: [0, 5, 0],
                  }
                : {}
            }
            transition={{ duration: 0.6 }}
          >
            <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 bg-gradient-to-br from-red-600 to-purple-600 rounded-full flex items-center justify-center text-4xl sm:text-5xl shadow-2xl shadow-red-500/50 ring-4 ring-red-400/50">
              {monster?.icon || "👹"}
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
          <div className="bg-red-500/20 backdrop-blur-sm px-2.5 sm:px-3 py-1 rounded-full border border-red-400/50">
            <span className="text-red-300 text-[11px] sm:text-xs font-bold">BOSS</span>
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
