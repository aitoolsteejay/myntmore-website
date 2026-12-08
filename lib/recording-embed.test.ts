import { describe, expect, it } from "vitest";
import { recordingEmbedUrl } from "./recording-embed";

describe("recordingEmbedUrl", () => {
  it("plays a Fathom share link through the embed player", () => {
    expect(recordingEmbedUrl("https://fathom.video/share/FkmKyFvPgKPr1R4YThkbTzAxjdwT_ke7")).toBe("https://fathom.video/embed/FkmKyFvPgKPr1R4YThkbTzAxjdwT_ke7");
  });
  it("handles YouTube, Loom and Vimeo", () => {
    expect(recordingEmbedUrl("https://www.youtube.com/watch?v=abc123")).toBe("https://www.youtube.com/embed/abc123");
    expect(recordingEmbedUrl("https://youtu.be/abc123")).toBe("https://www.youtube.com/embed/abc123");
    expect(recordingEmbedUrl("https://www.loom.com/share/xyz")).toBe("https://www.loom.com/embed/xyz");
    expect(recordingEmbedUrl("https://vimeo.com/12345")).toBe("https://player.vimeo.com/video/12345");
  });
  it("plays a Google Drive file through the Drive preview player", () => {
    expect(recordingEmbedUrl("https://drive.google.com/file/d/1AbC_dEf/view?usp=sharing")).toBe("https://drive.google.com/file/d/1AbC_dEf/preview");
    expect(recordingEmbedUrl("https://drive.google.com/open?id=1AbC_dEf")).toBe("https://drive.google.com/file/d/1AbC_dEf/preview");
  });
  it("returns null for other links and bad input", () => {
    expect(recordingEmbedUrl("https://zfrmz.com/viRIcOyB23MftpLVyX4f")).toBeNull();
    expect(recordingEmbedUrl("")).toBeNull();
  });
});
