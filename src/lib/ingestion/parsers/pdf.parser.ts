import { IDocumentParser, DocumentParserResult, ParsedChunk } from "./types";
import { chunkText } from "../chunker";
import path from "path";

export class PDFParser implements IDocumentParser {
  public supportedExtensions = [".pdf"];

  public async parse(fileBuffer: Buffer, fileName: string): Promise<DocumentParserResult> {
    const title = path.basename(fileName, path.extname(fileName));
    const rawText = fileBuffer.toString("utf-8");

    // Extract pages or readable text streams
    const pages = rawText.split(/\/Page\b/).filter(p => p.trim().length > 0);
    const pageCount = Math.max(pages.length, 1);

    const allChunks: ParsedChunk[] = [];
    let globalChunkIndex = 0;
    let fullTextAcc = "";

    if (pages.length > 1) {
      pages.forEach((pageText, idx) => {
        const cleanPageText = pageText.replace(/[^\x20-\x7E\n\r\t]/g, " ").trim();
        if (cleanPageText) {
          fullTextAcc += `\n--- Page ${idx + 1} ---\n` + cleanPageText;
          const pChunks = chunkText(cleanPageText, idx + 1);
          pChunks.forEach(c => {
            allChunks.push({
              ...c,
              chunkIndex: globalChunkIndex++,
            });
          });
        }
      });
    }

    if (allChunks.length === 0) {
      const fallbackText = rawText.replace(/[^\x20-\x7E\n\r\t]/g, " ").trim() || `[PDF Document: ${fileName}]`;
      fullTextAcc = fallbackText;
      const chunks = chunkText(fallbackText);
      chunks.forEach(c => allChunks.push(c));
    }

    return {
      title,
      fullText: fullTextAcc,
      pageCount,
      metadata: {
        fileType: "pdf",
        extractedPages: pageCount,
      },
      chunks: allChunks,
    };
  }
}
