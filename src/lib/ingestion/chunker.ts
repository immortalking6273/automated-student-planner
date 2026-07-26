import { ParsedChunk } from "./parsers/types";

export interface ChunkingOptions {
  maxChunkSize?: number; // Characters per chunk (~300-500 words)
  overlapSize?: number;  // Characters overlap
}

export function chunkText(
  text: string,
  pageNumber?: number,
  options: ChunkingOptions = {}
): ParsedChunk[] {
  const maxChunkSize = options.maxChunkSize || 1200;
  const overlapSize = options.overlapSize || 150;

  const chunks: ParsedChunk[] = [];
  const cleanText = text.trim();

  if (!cleanText) return [];

  if (cleanText.length <= maxChunkSize) {
    return [
      {
        content: cleanText,
        chunkIndex: 0,
        pageNumber,
      },
    ];
  }

  let start = 0;
  let chunkIndex = 0;

  while (start < cleanText.length) {
    let end = start + maxChunkSize;
    if (end > cleanText.length) {
      end = cleanText.length;
    } else {
      // Find nearest natural sentence or space boundary
      const lastPeriod = cleanText.lastIndexOf(".", end);
      const lastNewline = cleanText.lastIndexOf("\n", end);
      const boundary = Math.max(lastPeriod, lastNewline);
      if (boundary > start + maxChunkSize * 0.5) {
        end = boundary + 1;
      }
    }

    const content = cleanText.slice(start, end).trim();
    if (content) {
      chunks.push({
        content,
        chunkIndex,
        pageNumber,
      });
      chunkIndex++;
    }

    start = end - overlapSize;
    if (start >= cleanText.length - overlapSize) break;
  }

  return chunks;
}
