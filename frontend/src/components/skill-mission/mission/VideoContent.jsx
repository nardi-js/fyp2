import { CheckCircle, ExternalLink, PlayCircle } from "lucide-react";

const extractYoutubeId = (value) => {
  if (!value || typeof value !== "string") return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  // Direct ID support
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace("www.", "");

    if (host === "youtu.be") {
      return url.pathname.replace("/", "") || null;
    }

    if (host.endsWith("youtube.com")) {
      if (url.pathname === "/watch") {
        return url.searchParams.get("v");
      }
      if (url.pathname.startsWith("/embed/")) {
        return url.pathname.replace("/embed/", "");
      }
      if (url.pathname.startsWith("/shorts/")) {
        return url.pathname.replace("/shorts/", "");
      }
    }
  } catch (error) {
    return null;
  }

  return null;
};

const getEmbedUrl = (value) => {
  const id = extractYoutubeId(value);
  if (!id) return null;
  return `https://www.youtube.com/embed/${id}`;
};

const VideoContent = ({ content, onComplete }) => {
  const url =
    typeof content === "string"
      ? content
      : content?.youtubeUrl || content?.url || content?.videoUrl || "";
  const embedUrl = getEmbedUrl(url);

  return (
    <div className="flex flex-col min-h-[420px] md:min-h-[520px]">
      <div className="flex items-center gap-3 mb-4">
        <PlayCircle className="w-5 h-5 md:w-6 md:h-6 text-game-cyan" />
        <h2 className="text-xl md:text-2xl font-bold">Watch Video</h2>
      </div>

      {embedUrl ? (
        <div className="relative w-full rounded-xl overflow-hidden shadow-lg border border-slate-200 bg-slate-950">
          <div className="relative w-full pb-[56.25%]">
            <iframe
              src={embedUrl}
              title="YouTube video"
              className="absolute inset-0 h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Link YouTube tidak valid. Masukkan URL seperti:
          <span className="font-semibold"> https://youtu.be/VIDEO_ID</span>
        </div>
      )}

      {url && (
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 text-sm text-sky-600 hover:text-sky-700 mt-3"
        >
          <ExternalLink className="w-4 h-4" />
          Buka video di tab baru
        </a>
      )}

      <button
        onClick={onComplete}
        className="w-full mt-6 px-4 md:px-6 py-3 md:py-4 bg-gradient-to-r from-teal-500 to-sky-500 rounded-lg font-semibold hover:shadow-lg hover:shadow-teal-200/60 transition-all flex items-center justify-center gap-2 text-sm md:text-base text-white"
      >
        <CheckCircle className="w-4 h-4 md:w-5 md:h-5" />
        Saya sudah menonton - Lanjut
      </button>
    </div>
  );
};

export default VideoContent;
