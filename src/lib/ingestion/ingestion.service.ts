import path from "path";
import { db } from "../db";
import { storageService } from "./storage.service";
import { IDocumentParser, DocumentParserResult } from "./parsers/types";
import { TextParser } from "./parsers/text.parser";
import { PDFParser } from "./parsers/pdf.parser";
import { DOCXParser } from "./parsers/docx.parser";
import { PPTXParser } from "./parsers/pptx.parser";
import { ImageParser } from "./parsers/image.parser";
import { logger } from "../logger";
import { BadRequestError } from "../errors";

export class IngestionService {
  private parsers: IDocumentParser[] = [
    new TextParser(),
    new PDFParser(),
    new DOCXParser(),
    new PPTXParser(),
    new ImageParser(),
  ];

  private getParserForFile(fileName: string): IDocumentParser {
    const ext = path.extname(fileName).toLowerCase();
    const parser = this.parsers.find(p => p.supportedExtensions.includes(ext));
    if (!parser) {
      throw new BadRequestError(`Unsupported file format '${ext}'. Allowed: PDF, DOCX, PPTX, TXT, MD, Images.`);
    }
    return parser;
  }

  public async processDocument(
    fileBuffer: Buffer,
    originalName: string,
    workspaceId: string,
    folderId?: string
  ) {
    logger.info("Starting document ingestion process", { fileName: originalName, workspaceId });

    // 1. Save file to storage
    const { fileUrl, size } = await storageService.saveFile(fileBuffer, originalName);

    const ext = path.extname(originalName).toLowerCase().slice(1);

    // 2. Select parser & extract content
    const parser = this.getParserForFile(originalName);
    let parseResult: DocumentParserResult;
    try {
      parseResult = await parser.parse(fileBuffer, originalName);
    } catch (err) {
      logger.error("Document parsing failed", err, { fileName: originalName });
      parseResult = {
        title: path.basename(originalName, path.extname(originalName)),
        fullText: `[Fallback Raw Text from ${originalName}]`,
        chunks: [{ content: `Failed to parse binary formatting. Raw text unavailable.`, chunkIndex: 0 }],
      };
    }

    // 3. Save Document and Chunks inside Prisma transaction
    const result = await db.$transaction(async (tx) => {
      const doc = await tx.document.create({
        data: {
          title: parseResult.title,
          fileUrl,
          fileType: ext,
          fileSize: size,
          status: "READY",
          workspaceId,
          folderId: folderId || null,
        },
      });

      if (parseResult.chunks.length > 0) {
        await tx.documentChunk.createMany({
          data: parseResult.chunks.map(chunk => ({
            documentId: doc.id,
            content: chunk.content,
            chunkIndex: chunk.chunkIndex,
            pageNumber: chunk.pageNumber || null,
            metadata: (chunk.metadata || parseResult.metadata || {}) as any,
          })),
        });
      }

      return doc;
    });

    logger.info("Document ingestion completed successfully", { documentId: result.id, chunksCreated: parseResult.chunks.length });

    return {
      document: result,
      extractedText: parseResult.fullText,
      chunkCount: parseResult.chunks.length,
      pageCount: parseResult.pageCount || 1,
    };
  }
}

export const ingestionService = new IngestionService();
