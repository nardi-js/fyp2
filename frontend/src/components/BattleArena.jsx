import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Zap, Skull, Sword, Shield } from 'lucide-react';
import { useState, useEffect } from 'react';

const BattleArena = ({ monster, playerHealth, monsterHealth, isAttacking, showVictory, showDefeat }) => {
  const [attackEffect, setAttackEffect] = useState(false);
  const [damageNumbers, setDamageNumbers] = useState([]);

  useEffect(() => {
    if (isAttacking) {
      setAttackEffect(true);
      const damage = Math.floor(Math.random() * 20) + 10;
      setDamageNumbers([...damageNumbers, { id: Date.now(), value: damage }]);
      
      setTimeout(() => setAttackEffect(false), 500);
      setTimeout(() => {
        setDamageNumbers(prev => prev.filter(d => d.id !== damageNumbers[damageNumbers.length - 1]?.id));
      }, 1000);
    }
  }, [isAttacking]);

  return (
    <div className="relative w-full h-[400px] bg-gradient-to-b from-purple-900/20 to-black/40 rounded-xl overflow-hidden border-2 border-purple-500/30">
      {/* Background effects */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDEwIEwgNDAgMTAgTSAxMCAwIEwgMTAgNDAgTSAwIDIwIEwgNDAgMjAgTSAyMCAwIEwgMjAgNDAgTSAwIDMwIEwgNDAgMzAgTSAzMCAwIEwgMzAgNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-20"></div>
      
      {/* Battle participants */}
      <div className="relative h-full flex items-center justify-between px-12">
        {/* Player Character */}
        <div className="flex flex-col items-center space-y-4">
          <motion.div
            animate={{
              x: attackEffect ? [0, 50, 0] : 0,
              scale: attackEffect ? [1, 1.2, 1] : 1,
            }}
            transition={{ duration: 0.5 }}
            className="relative"
          >
            {/* Player sprite */}
            <motion.div
              animate={{
                y: [0, -5, 0],
              }}
              transition={{
                repeat: Infinity,
                duration: 2,
                ease: "easeInOut"
              }}
              className="text-8xl filter drop-shadow-2xl"
            >
              🧙‍♂️
            </motion.div>
            
            {/* Attack effect */}
            <AnimatePresence>
              {attackEffect && (
                <motion.div
                  initial={{ opacity: 0, x: 0, scale: 0.5 }}
                  animate={{ opacity: 1, x: 100, scale: 1.5 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                  className="absolute top-1/2 left-1/2 text-6xl"
                >
                  ⚔️
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Player health bar */}
          <div className="w-48 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-red-400" />
                <span className="font-bold text-cyan-400">You</span>
              </div>
              <span className="text-cyan-400">{playerHealth}/100</span>
            </div>
            <div className="w-full bg-black/50 rounded-full h-4 border-2 border-cyan-500/50">
              <motion.div
                initial={{ width: '100%' }}
                animate={{ width: `${playerHealth}%` }}
                className="bg-gradient-to-r from-cyan-400 to-blue-500 h-full rounded-full shadow-lg shadow-cyan-500/50"
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        </div>

        {/* VS indicator */}
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            rotate: [0, 5, -5, 0]
          }}
          transition={{
            repeat: Infinity,
            duration: 2
          }}
          className="text-4xl font-bold text-purple-400 bg-black/50 px-6 py-3 rounded-lg border-2 border-purple-500/50 shadow-lg shadow-purple-500/50"
        >
          VS
        </motion.div>

        {/* Monster */}
        <div className="flex flex-col items-center space-y-4">
          <motion.div
            animate={{
              x: attackEffect ? [-20, 0] : 0,
              rotate: monsterHealth === 0 ? 180 : 0,
              scale: monsterHealth === 0 ? 0.8 : 1,
            }}
            transition={{ duration: 0.5 }}
            className="relative"
          >
            {/* Monster sprite */}
            <motion.div
              animate={{
                y: monsterHealth > 0 ? [0, -8, 0] : 0,
                opacity: monsterHealth === 0 ? 0.3 : 1,
              }}
              transition={{
                y: {
                  repeat: Infinity,
                  duration: 1.5,
                  ease: "easeInOut"
                }
              }}
              className="text-8xl filter drop-shadow-2xl"
            >
              {monster?.image || '👾'}
            </motion.div>

            {/* Damage numbers */}
            <AnimatePresence>
              {damageNumbers.map((dmg) => (
                <motion.div
                  key={dmg.id}
                  initial={{ opacity: 1, y: 0, scale: 1 }}
                  animate={{ opacity: 0, y: -50, scale: 1.5 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1 }}
                  className="absolute top-0 left-1/2 -translate-x-1/2 text-3xl font-bold text-red-500"
                  style={{ textShadow: '0 0 10px rgba(255,0,0,0.8)' }}
                >
                  -{dmg.value}
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Hit effect */}
            <AnimatePresence>
              {attackEffect && (
                <>
                  <motion.div
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: [0, 1, 0], scale: [0, 2, 3] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                    className="absolute inset-0 bg-red-500 rounded-full blur-xl"
                  />
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 1, 0] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3, repeat: 2 }}
                    className="absolute inset-0 bg-white/30 rounded-lg"
                  />
                </>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Monster health bar */}
          <div className="w-48 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Skull className="w-4 h-4 text-red-400" />
                <span className="font-bold text-red-400">{monster?.name || 'Monster'}</span>
              </div>
              <span className="text-red-400">{monsterHealth}/100</span>
            </div>
            <div className="w-full bg-black/50 rounded-full h-4 border-2 border-red-500/50">
              <motion.div
                initial={{ width: '100%' }}
                animate={{ width: `${monsterHealth}%` }}
                className="bg-gradient-to-r from-red-500 to-red-700 h-full rounded-full shadow-lg shadow-red-500/50"
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Victory overlay */}
      <AnimatePresence>
        {showVictory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-gradient-to-b from-green-500/20 to-emerald-500/20 backdrop-blur-sm flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", duration: 0.8 }}
              className="text-center"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="text-9xl mb-4"
              >
                🏆
              </motion.div>
              <h2 className="text-5xl font-bold text-green-400 mb-2" style={{ textShadow: '0 0 20px rgba(74, 222, 128, 0.8)' }}>
                VICTORY!
              </h2>
              <p className="text-2xl text-emerald-300">Monster Defeated!</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Defeat overlay */}
      <AnimatePresence>
        {showDefeat && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-gradient-to-b from-red-500/20 to-red-900/20 backdrop-blur-sm flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", duration: 0.8 }}
              className="text-center"
            >
              <div className="text-9xl mb-4">💀</div>
              <h2 className="text-5xl font-bold text-red-400 mb-2" style={{ textShadow: '0 0 20px rgba(248, 113, 113, 0.8)' }}>
                DEFEATED
              </h2>
              <p className="text-2xl text-red-300">Try Again!</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Particle effects */}
      {attackEffect && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(10)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ 
                opacity: 1, 
                x: '50%', 
                y: '50%',
                scale: 1 
              }}
              animate={{ 
                opacity: 0,
                x: `${50 + (Math.random() - 0.5) * 100}%`,
                y: `${50 + (Math.random() - 0.5) * 100}%`,
                scale: 0
              }}
              transition={{ duration: 0.8, delay: i * 0.05 }}
              className="absolute w-2 h-2 bg-yellow-400 rounded-full"
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default BattleArena;
