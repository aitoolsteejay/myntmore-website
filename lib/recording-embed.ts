// Turns a recording link into something that can play inside the event page, or null when it can only be opened as a
// link. Fathom share links (https://fathom.video/share/<token>) are played through Fathom's own embed player, so the
// recording needs no download or upload; YouTube, Vimeo and Loom links work the same way.
export function recordingEmbedUrl(url: string): string | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^www\./, "");
  const parts = u.pathname.split("/").filter(Boolean);

  if (host === "fathom.video" && (parts[0] === "share" || parts[0] === "embed") && parts[1]) {
    return `https://fathom.video/embed/${parts[1]}`;
  }
  if (host === "youtu.be" && parts[0]) return `https://www.youtube.com/embed/${parts[0]}`;
  if ((host === "youtube.com" || host === "m.youtube.com") && u.searchParams.get("v")) {
    return `https://www.youtube.com/embed/${u.searchParams.get("v")}`;
  }
  if (host === "loom.com" && parts[0] === "share" && parts[1]) return `https://www.loom.com/embed/${parts[1]}`;
  if (host === "vimeo.com" && /^\d+$/.test(parts[0] ?? "")) return `https://player.vimeo.com/video/${parts[0]}`;
  return null;
}
