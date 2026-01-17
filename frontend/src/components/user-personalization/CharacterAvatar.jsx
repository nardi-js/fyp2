import {
  CHARACTER_BODIES,
  HAIR_STYLES,
  SKIN_COLORS,
  CLOTHES_STYLES,
} from "../../constants/characterOptions";

/**
 * CharacterAvatar Component
 * Displays a user's character customization
 */
const CharacterAvatar = ({ character, size = "md", showDetails = false }) => {
  if (!character) {
    character = {
      body: "warrior",
      hair: "short",
      skinColor: "#F5D0A9",
      clothes: "basic",
    };
  }

  const sizeClasses = {
    sm: "text-4xl",
    md: "text-6xl",
    lg: "text-8xl",
    xl: "text-9xl",
  };

  const containerSizes = {
    sm: "w-16 h-16",
    md: "w-24 h-24",
    lg: "w-32 h-32",
    xl: "w-40 h-40",
  };

  const bodyIcon =
    CHARACTER_BODIES.find((b) => b.id === character.body)?.icon || "⚔️";
  const hairInfo = HAIR_STYLES.find((h) => h.id === character.hair);
  const skinInfo = SKIN_COLORS.find((s) => s.color === character.skinColor);
  const clothesInfo = CLOTHES_STYLES.find((c) => c.id === character.clothes);

  return (
    <div className="flex flex-col items-center">
      {/* Character Icon with Background */}
      <div
        className={`${containerSizes[size]} rounded-full flex items-center justify-center border-4 border-white/20 shadow-lg relative overflow-hidden`}
        style={{
          background: `linear-gradient(135deg, ${character.skinColor}40 0%, ${character.skinColor}20 100%)`,
        }}
      >
        <div className={`${sizeClasses[size]} relative z-10`}>{bodyIcon}</div>

        {/* Skin color indicator */}
        <div
          className="absolute bottom-0 left-0 right-0 h-1/3 opacity-30"
          style={{ backgroundColor: character.skinColor }}
        />
      </div>

      {/* Character Details */}
      {showDetails && (
        <div className="mt-3 space-y-1 text-center">
          <div className="flex items-center justify-center gap-2">
            <span className="text-xs text-slate-400">Type:</span>
            <span className="text-sm font-medium text-white">
              {CHARACTER_BODIES.find((b) => b.id === character.body)?.name}
            </span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <span className="text-xs text-slate-400">Hair:</span>
            <span className="text-sm font-medium text-white flex items-center gap-1">
              {hairInfo?.emoji} {hairInfo?.name}
            </span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <span className="text-xs text-slate-400">Skin:</span>
            <div className="flex items-center gap-1">
              <div
                className="w-4 h-4 rounded-full border border-white/50"
                style={{ backgroundColor: character.skinColor }}
              />
              <span className="text-sm font-medium text-white">
                {skinInfo?.name}
              </span>
            </div>
          </div>
          <div className="flex items-center justify-center gap-2">
            <span className="text-xs text-slate-400">Outfit:</span>
            <span className="text-sm font-medium text-white flex items-center gap-1">
              {clothesInfo?.emoji} {clothesInfo?.name}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default CharacterAvatar;
