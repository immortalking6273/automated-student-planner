import type { PrismaClient } from "@prisma/client";
import { logger } from "./logger";
import fs from "fs";
import path from "path";

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

// Persistent Store Engine for Standalone & Android ARM64 Termux Compatibility
class PureJSDatabaseStore {
  private dataFilePath: string;
  private backupDirPath: string;
  private store: Record<string, any[]> = {
    user: [],
    workspace: [],
    folder: [],
    document: [],
    documentChunk: [],
    note: [],
    task: [],
    flashcardDeck: [],
    flashcard: [],
    quiz: [],
    quizQuestion: [],
    mindMap: [],
    studySession: [],
    collaborator: [],
  };

  constructor() {
    const dataDir = path.join(process.cwd(), ".data");
    this.backupDirPath = path.join(dataDir, "backups");
    if (!fs.existsSync(dataDir)) {
      try {
        fs.mkdirSync(dataDir, { recursive: true });
      } catch (_) {}
    }
    if (!fs.existsSync(this.backupDirPath)) {
      try {
        fs.mkdirSync(this.backupDirPath, { recursive: true });
      } catch (_) {}
    }
    this.dataFilePath = path.join(dataDir, "asp_store.json");
    this.loadFromDisk();
  }

  private loadFromDisk() {
    try {
      if (fs.existsSync(this.dataFilePath)) {
        const raw = fs.readFileSync(this.dataFilePath, "utf8");
        const parsed = JSON.parse(raw);
        this.store = { ...this.store, ...parsed };
      }
    } catch (err) {
      logger.warn("PureJSDatabaseStore load warning", { error: String(err) });
    }
  }

  private saveToDisk() {
    try {
      fs.writeFileSync(this.dataFilePath, JSON.stringify(this.store, null, 2), "utf8");
    } catch (err) {
      logger.warn("PureJSDatabaseStore save warning", { error: String(err) });
    }
  }

  public backupToDisk(): string {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const backupFile = path.join(this.backupDirPath, `asp_backup_${timestamp}.json`);
    try {
      fs.writeFileSync(backupFile, JSON.stringify(this.store, null, 2), "utf8");
      logger.info("Database backup created successfully", { backupFile });
      return backupFile;
    } catch (err) {
      logger.error("Failed to create database backup", err);
      throw err;
    }
  }

  private createModelDelegate(collectionName: string) {
    return {
      findUnique: async (args: any) => {
        const list = this.store[collectionName] || [];
        if (args?.where?.id) return list.find((item) => item.id === args.where.id) || null;
        if (args?.where?.email) return list.find((item) => item.email === args.where.email) || null;
        return null;
      },
      findFirst: async (args: any) => {
        const list = this.store[collectionName] || [];
        if (!args?.where) return list[0] || null;
        return (
          list.find((item) => {
            return Object.entries(args.where).every(([k, v]) => item[k] === v);
          }) || null
        );
      },
      findMany: async (args: any) => {
        let list = this.store[collectionName] || [];
        if (args?.where) {
          list = list.filter((item) => {
            return Object.entries(args.where).every(([k, v]) => {
              if (v === undefined) return true;
              return item[k] === v;
            });
          });
        }
        return list;
      },
      create: async (args: any) => {
        const newItem = {
          id: args?.data?.id || `${collectionName}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          createdAt: new Date(),
          updatedAt: new Date(),
          ...args?.data,
        };
        if (!this.store[collectionName]) this.store[collectionName] = [];
        this.store[collectionName].push(newItem);
        this.saveToDisk();
        return newItem;
      },
      createMany: async (args: any) => {
        const items = args?.data || [];
        if (!this.store[collectionName]) this.store[collectionName] = [];
        let count = 0;
        for (const d of items) {
          this.store[collectionName].push({
            id: d.id || `${collectionName}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            createdAt: new Date(),
            ...d,
          });
          count++;
        }
        this.saveToDisk();
        return { count };
      },
      update: async (args: any) => {
        const list = this.store[collectionName] || [];
        const index = list.findIndex((item) => item.id === args?.where?.id);
        if (index === -1) {
          const created = {
            id: args?.where?.id || `${collectionName}-${Date.now()}`,
            createdAt: new Date(),
            updatedAt: new Date(),
            ...args?.data,
          };
          if (!this.store[collectionName]) this.store[collectionName] = [];
          this.store[collectionName].push(created);
          this.saveToDisk();
          return created;
        }
        list[index] = { ...list[index], ...args.data, updatedAt: new Date() };
        this.saveToDisk();
        return list[index];
      },
      delete: async (args: any) => {
        const list = this.store[collectionName] || [];
        const index = list.findIndex((item) => item.id === args?.where?.id);
        if (index === -1) return { id: args?.where?.id };
        const [deleted] = list.splice(index, 1);
        this.saveToDisk();
        return deleted;
      },
      deleteMany: async (args: any) => {
        if (!args?.where) {
          const count = (this.store[collectionName] || []).length;
          this.store[collectionName] = [];
          this.saveToDisk();
          return { count };
        }
        const initial = (this.store[collectionName] || []).length;
        this.store[collectionName] = (this.store[collectionName] || []).filter((item) => {
          return !Object.entries(args.where).every(([k, v]) => item[k] === v);
        });
        this.saveToDisk();
        return { count: initial - this.store[collectionName].length };
      },
    };
  }

  public getClient(): any {
    const client: any = {
      $queryRaw: async () => [{ 1: 1 }],
      $transaction: async (cb: any) => cb(client),
      user: this.createModelDelegate("user"),
      workspace: this.createModelDelegate("workspace"),
      folder: this.createModelDelegate("folder"),
      document: this.createModelDelegate("document"),
      documentChunk: this.createModelDelegate("documentChunk"),
      note: this.createModelDelegate("note"),
      task: this.createModelDelegate("task"),
      flashcardDeck: this.createModelDelegate("flashcardDeck"),
      flashcard: this.createModelDelegate("flashcard"),
      quiz: this.createModelDelegate("quiz"),
      quizQuestion: this.createModelDelegate("quizQuestion"),
      mindMap: this.createModelDelegate("mindMap"),
      studySession: this.createModelDelegate("studySession"),
      collaborator: this.createModelDelegate("collaborator"),
      backup: () => this.backupToDisk(),
    };
    return client;
  }
}

function createPrismaClient(): PrismaClient {
  const isARM64Android =
    process.arch === "arm64" ||
    process.platform === "android" ||
    Boolean(process.env.TERMUX_VERSION);

  if (process.env.NODE_ENV === "test" || isARM64Android) {
    logger.info("Initializing Pure JS ARM64 Database Store for Android Termux compatibility.");
    const pureStore = new PureJSDatabaseStore();
    return pureStore.getClient() as PrismaClient;
  }

  try {
    const { PrismaClient: NativePrisma } = require("@prisma/client");
    return (
      global.prisma ||
      new NativePrisma({
        log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
      })
    );
  } catch (err) {
    logger.warn("Native Prisma engine initialization failed. Falling back to Pure JS ARM64 Store.", { error: String(err) });
    const pureStore = new PureJSDatabaseStore();
    return pureStore.getClient() as PrismaClient;
  }
}

export const db = createPrismaClient();

if (process.env.NODE_ENV !== "production" && process.env.NODE_ENV !== "test") {
  global.prisma = db;
}

export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    await db.$queryRaw`SELECT 1`;
    logger.info("Database connection verified successfully.");
    return true;
  } catch (err) {
    logger.error("Failed to connect to database", err);
    return false;
  }
}
