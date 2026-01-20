const DICEBEAR_BASE_URL = "https://api.dicebear.com/7.x";
const DEFAULT_STYLE = "notionists-neutral";
const DEFAULT_SIZE = "128";

const normalizeSeed = (seed) => {
  if (!seed) return "user";
  return typeof seed === "string" ? seed : String(seed);
};

export const buildDiceBearUrl = (seed, options = {}) => {
  const params = new URLSearchParams({
    seed: normalizeSeed(seed),
    size: DEFAULT_SIZE,
    ...options,
  });

  return `${DICEBEAR_BASE_URL}/${DEFAULT_STYLE}/svg?${params.toString()}`;
};

export const getDefaultAvatarUrl = (user) => {
  if (!user) {
    return buildDiceBearUrl("user");
  }

  const seed =
    user._id?.toString?.() ||
    user.id?.toString?.() ||
    user.email ||
    user.username ||
    "user";

  return buildDiceBearUrl(seed);
};
