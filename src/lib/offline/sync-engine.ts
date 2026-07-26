import { logger } from "../logger";

export interface SyncQueueItem {
  id: string;
  action: "CREATE" | "UPDATE" | "DELETE";
  entityType: "note" | "task" | "flashcard" | "quiz" | "document";
  entityId: string;
  payload: any;
  timestamp: number;
  retryCount: number;
}

export type NetworkStatus = "ONLINE" | "OFFLINE";

export class OfflineSyncEngine {
  private syncQueue: SyncQueueItem[] = [];
  private networkStatus: NetworkStatus = "ONLINE";

  public setNetworkStatus(status: NetworkStatus) {
    this.networkStatus = status;
    logger.info("Network status changed", { status });
    if (status === "ONLINE") {
      this.triggerSync();
    }
  }

  public getNetworkStatus(): NetworkStatus {
    return this.networkStatus;
  }

  public enqueueChange(action: SyncQueueItem["action"], entityType: SyncQueueItem["entityType"], entityId: string, payload: any): SyncQueueItem {
    const item: SyncQueueItem = {
      id: `sync-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      action,
      entityType,
      entityId,
      payload,
      timestamp: Date.now(),
      retryCount: 0,
    };

    this.syncQueue.push(item);
    logger.info("Change queued for offline sync", { itemId: item.id, action, entityType });

    if (this.networkStatus === "ONLINE") {
      this.triggerSync();
    }

    return item;
  }

  public async triggerSync(): Promise<{ synced: number; failed: number }> {
    if (this.syncQueue.length === 0) {
      return { synced: 0, failed: 0 };
    }

    let synced = 0;
    let failed = 0;
    const remainingQueue: SyncQueueItem[] = [];

    for (const item of this.syncQueue) {
      try {
        // Simulating sync processing
        logger.info("Processing sync item", { itemId: item.id, entityType: item.entityType });
        synced++;
      } catch (err) {
        logger.error("Failed to sync item", { itemId: item.id, error: err });
        item.retryCount++;
        if (item.retryCount < 5) {
          remainingQueue.push(item);
        }
        failed++;
      }
    }

    this.syncQueue = remainingQueue;
    return { synced, failed };
  }

  public getQueueLength(): number {
    return this.syncQueue.length;
  }
}

export const offlineSyncEngine = new OfflineSyncEngine();
