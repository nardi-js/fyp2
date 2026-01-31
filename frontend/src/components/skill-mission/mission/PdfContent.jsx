import { CheckCircle, ExternalLink, FileText } from "lucide-react";

const extractDriveFileId = (value) => {
  if (!value || typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace("www.", "");

    if (host === "drive.google.com") {
      if (url.pathname.startsWith("/file/d/")) {
        return url.pathname.split("/file/d/")[1]?.split("/")[0] || null;
      }
      if (url.pathname === "/open") {
        return url.searchParams.get("id");
      }
      if (url.pathname === "/uc") {
        return url.searchParams.get("id");
      }
    }
  } catch (error) {
    return null;
  }

  return null;
};

const buildEmbedUrl = (value) => {
  const fileId = extractDriveFileId(value);
  if (fileId) {
    return `https://drive.google.com/file/d/${fileId}/preview`;
  }

  // Fallback: assume direct PDF URL
  if (typeof value === "string" && value.trim()) {
    return value.trim();
  }

  return null;
};

const PdfContent = ({ content, onComplete }) => {
  const url =
    typeof content === "string"
      ? content
      : content?.pdfUrl || content?.url || content?.slideUrl || "";
  const embedUrl = buildEmbedUrl(url);

  return (
    <div className="flex flex-col min-h-[420px] md:min-h-[520px]">
      <div className="flex items-center gap-3 mb-4">
        <FileText className="w-5 h-5 md:w-6 md:h-6 text-game-cyan" />
        <h2 className="text-xl md:text-2xl font-bold">Slide PDF</h2>
      </div>

      {embedUrl ? (
        <div className="relative w-full rounded-xl overflow-hidden shadow-lg border border-slate-200 bg-white">
          <iframe
            src={embedUrl}
            title="PDF slides"
            className="h-[480px] md:h-[540px] w-full"
            allow="autoplay"
          />
        </div>
      ) : (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Link PDF tidak valid. Gunakan link share Google Drive atau URL PDF.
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
          Buka PDF di tab baru
        </a>
      )}

      <button
        onClick={onComplete}
        className="w-full mt-6 px-4 md:px-6 py-3 md:py-4 bg-gradient-to-r from-teal-500 to-sky-500 rounded-lg font-semibold hover:shadow-lg hover:shadow-teal-200/60 transition-all flex items-center justify-center gap-2 text-sm md:text-base text-white"
      >
        <CheckCircle className="w-4 h-4 md:w-5 md:h-5" />
        Saya sudah lihat - Lanjut
      </button>
    </div>
  );
};

export default PdfContent;
