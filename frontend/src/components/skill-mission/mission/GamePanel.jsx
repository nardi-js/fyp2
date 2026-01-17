import { motion } from "framer-motion";

const GamePanel = ({
  leftPanel,
  rightPanel,
  leftWidth = "50%",
  className = "",
}) => {
  return (
    <div className={`flex flex-col lg:flex-row gap-4 h-full ${className}`}>
      {/* Left Panel - Visualization (Map with scroll) */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="w-full lg:w-1/2 bg-white/80 backdrop-blur-sm rounded-xl shadow-xl overflow-hidden"
        style={{ minHeight: "600px", maxHeight: "800px" }}
      >
        <div className="h-full overflow-y-auto overflow-x-hidden">
          {leftPanel}
        </div>
      </motion.div>

      {/* Right Panel - Mission Content */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.1 }}
        className="w-full lg:w-1/2 bg-white/80 backdrop-blur-sm rounded-xl shadow-xl overflow-auto"
        style={{ minHeight: "600px", maxHeight: "800px" }}
      >
        <div className="p-6">{rightPanel}</div>
      </motion.div>
    </div>
  );
};

export default GamePanel;
