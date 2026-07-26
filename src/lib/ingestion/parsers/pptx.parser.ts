import { IDocumentParser, DocumentParserResult } from "./types";
import { chunkText } from "../chunker";
import path from "path";

export class PPTXParser implements IDocumentParser {
  public supportedExtensions = [".pptx", ".ppt"];

  public async parse(fileBuffer: Buffer, fileName: string): Promise<DocumentParserResult> {
    const title = path.basename(fileName, path.extname(fileName));
    const rawContent = fileBuffer.toString("utf-8");

    // Extract slide blocks
    const cleanText = rawContent.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const fullText = cleanText || `[PPTX Presentation: ${fileName}]`;
    const chunks = chunkText(fullText);

    return {
      title,
      fullText,
      pageCount: Math.ceil(fullText.length / 1000) || 1,
      metadata: {
        fileType: "pptx",
        slideCount: Math.ceil(fullText.length / 1000) || 1,
      },
      chunks,
    };
  }
}
