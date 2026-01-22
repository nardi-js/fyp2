import { motion } from "framer-motion";

const GamePanel = ({
  leftPanel,
  rightPanel,
  leftWidth = "50%",
  leftPanelClassName = "",
  leftPanelContentClassName = "",
  rightPanelClassName = "",
  className = "",
}) => {
  const leftPanelHasBg = /\bbg-/.test(leftPanelClassName);
  const rightPanelHasBg = /\bbg-/.test(rightPanelClassName);

  const leftPanelBase = `w-full lg:w-1/2 lg:h-full min-h-[260px] sm:min-h-[340px] lg:min-h-0 ${
    leftPanelHasBg ? "" : "bg-white/85"
  } backdrop-blur-sm rounded-2xl shadow-xl overflow-hidden border border-slate-200`;
  const rightPanelBase = `w-full lg:w-1/2 lg:h-full min-h-[260px] sm:min-h-[340px] lg:min-h-0 ${
    rightPanelHasBg ? "" : "bg-white/85"
  } backdrop-blur-sm rounded-2xl shadow-xl overflow-auto border border-slate-200`;

  return (
    <div className={`flex flex-col lg:flex-row gap-4 lg:h-[calc(100vh-260px)] ${className}`}>
      {/* Left Panel - Visualization (Map with scroll) */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className={`${leftPanelBase} ${leftPanelClassName}`}
      >
        <div className={`h-full min-h-[260px] sm:min-h-[340px] lg:min-h-[420px] overflow-y-auto overflow-x-hidden ${leftPanelContentClassName}`}>
          {leftPanel}
        </div>
      </motion.div>

      {/* Right Panel - Mission Content */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.1 }}
        className={`${rightPanelBase} ${rightPanelClassName}`}
      >
        <div className="p-6">{rightPanel}</div>
      </motion.div>
    </div>
  );
};

export default GamePanel;
