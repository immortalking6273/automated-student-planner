import { IDocumentParser, DocumentParserResult } from "./types";
import { chunkText } from "../chunker";
import path from "path";

export class DOCXParser implements IDocumentParser {
  public supportedExtensions = [".docx", ".doc"];

  public async parse(fileBuffer: Buffer, fileName: string): Promise<DocumentParserResult> {
    const title = path.basename(fileName, path.extname(fileName));
    const rawContent = fileBuffer.toString("utf-8");

    // Clean XML tags or extract text strings
    const cleanText = rawContent.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const fullText = cleanText || `[DOCX Document: ${fileName}]`;
    const chunks = chunkText(fullText);

    return {
      title,
      fullText,
      pageCount: Math.ceil(fullText.length / 2500) || 1,
      metadata: {
        fileType: "docx",
      },
      chunks,
    };
  }
}
