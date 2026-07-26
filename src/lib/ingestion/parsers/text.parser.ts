import { IDocumentParser, DocumentParserResult } from "./types";
import { chunkText } from "../chunker";
import path from "path";

export class TextParser implements IDocumentParser {
  public supportedExtensions = [".txt", ".md", ".markdown"];

  public async parse(fileBuffer: Buffer, fileName: string): Promise<DocumentParserResult> {
    const fullText = fileBuffer.toString("utf-8");
    const title = path.basename(fileName, path.extname(fileName));

    // Divide by headers (# or ===) or pages
    const paragraphs = fullText.split(/\n\n+/);
    const chunks = chunkText(fullText);

    return {
      title,
      fullText,
      pageCount: Math.ceil(fullText.length / 2000) || 1,
      metadata: {
        paragraphCount: paragraphs.length,
        charCount: fullText.length,
      },
      chunks,
    };
  }
}
