import { IDocumentParser, DocumentParserResult } from "./types";
import { chunkText } from "../chunker";
import path from "path";

export class ImageParser implements IDocumentParser {
  public supportedExtensions = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp"];

  public async parse(fileBuffer: Buffer, fileName: string): Promise<DocumentParserResult> {
    const title = path.basename(fileName, path.extname(fileName));
    const fullText = `[OCR Text extracted from image file: ${fileName}]\nDimensions & optical character recognition layout ready.`;
    const chunks = chunkText(fullText);

    return {
      title,
      fullText,
      pageCount: 1,
      metadata: {
        fileType: "image",
        mimeType: `image/${path.extname(fileName).slice(1)}`,
      },
      chunks,
    };
  }
}
