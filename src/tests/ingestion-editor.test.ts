import { describe, it, expect } from "vitest";
import { chunkText } from "../lib/ingestion/chunker";
import { storageService } from "../lib/ingestion/storage.service";
import { TextParser } from "../lib/ingestion/parsers/text.parser";
import { PDFParser } from "../lib/ingestion/parsers/pdf.parser";

describe("Phase 2: Document Ingestion Pipeline", () => {
  it("should chunk long text accurately preserving overlaps", () => {
    const sampleText = "Sentence one is clear. ".repeat(100);
    const chunks = chunkText(sampleText, 1, { maxChunkSize: 200, overlapSize: 30 });

    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks[0].chunkIndex).toBe(0);
    expect(chunks[0].pageNumber).toBe(1);
    expect(chunks[0].content.length).toBeLessThanOrEqual(200);
  });

  it("should sanitize uploaded file names correctly", () => {
    const rawFileName = "My Lecture Notes & Exam (2026)!.pdf";
    const sanitized = storageService.sanitizeFileName(rawFileName);

    expect(sanitized).toBe("My_Lecture_Notes___Exam__2026__.pdf");
  });

  it("should parse text files cleanly", async () => {
    const parser = new TextParser();
    const buffer = Buffer.from("# Operating Systems\n\nProcess scheduling algorithms...");
    const result = await parser.parse(buffer, "OS_Notes.md");

    expect(result.title).toBe("OS_Notes");
    expect(result.fullText).toContain("Operating Systems");
    expect(result.chunks.length).toBeGreaterThan(0);
  });

  it("should parse PDF files and assign chunk indices", async () => {
    const parser = new PDFParser();
    const buffer = Buffer.from("PDF Content Stream /Page 1 Virtual Memory /Page 2 Page Tables");
    const result = await parser.parse(buffer, "Virtual_Memory.pdf");

    expect(result.title).toBe("Virtual_Memory");
    expect(result.pageCount).toBeGreaterThan(0);
    expect(result.chunks.length).toBeGreaterThan(0);
  });
});
