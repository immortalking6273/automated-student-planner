export interface ParsedChunk {
  content: string;
  chunkIndex: number;
  pageNumber?: number;
  metadata?: Record<string, unknown>;
}

export interface DocumentParserResult {
  title: string;
  fullText: string;
  pageCount?: number;
  metadata?: Record<string, unknown>;
  chunks: ParsedChunk[];
}

export interface IDocumentParser {
  supportedExtensions: string[];
  parse(fileBuffer: Buffer, fileName: string): Promise<DocumentParserResult>;
}
