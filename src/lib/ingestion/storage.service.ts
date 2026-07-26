import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { logger } from "../logger";
import { BadRequestError } from "../errors";

export class FileStorageService {
  private uploadDir: string;

  constructor(uploadDir?: string) {
    this.uploadDir = uploadDir || path.join(process.cwd(), "uploads");
  }

  private async ensureUploadDirExists(): Promise<void> {
    try {
      await fs.access(this.uploadDir);
    } catch {
      await fs.mkdir(this.uploadDir, { recursive: true });
    }
  }

  public sanitizeFileName(originalName: string): string {
    return originalName.replace(/[^a-zA-Z0-9_.-]/g, "_");
  }

  public async saveFile(buffer: Buffer, originalName: string): Promise<{ fileUrl: string; filePath: string; size: number }> {
    await this.ensureUploadDirExists();

    const sanitized = this.sanitizeFileName(originalName);
    const fileExt = path.extname(sanitized);
    const uniqueId = crypto.randomUUID();
    const storedFileName = `${uniqueId}_${sanitized}`;
    const filePath = path.join(this.uploadDir, storedFileName);

    await fs.writeFile(filePath, buffer);
    logger.info("File saved to storage", { filePath, size: buffer.length });

    const fileUrl = `/uploads/${storedFileName}`;

    return {
      fileUrl,
      filePath,
      size: buffer.length,
    };
  }

  public async deleteFile(filePath: string): Promise<void> {
    try {
      await fs.unlink(filePath);
      logger.info("File deleted from storage", { filePath });
    } catch (err) {
      logger.warn("Failed to delete file from storage", { filePath, error: err });
    }
  }
}

export const storageService = new FileStorageService();
