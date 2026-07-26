import { describe, it, expect } from "vitest";
import { offlineSyncEngine } from "@/lib/offline/sync-engine";

describe("Offline Sync & Local Queue Engine", () => {
  it("should queue offline changes and report queue length", () => {
    offlineSyncEngine.setNetworkStatus("OFFLINE");
    const item = offlineSyncEngine.enqueueChange("CREATE", "note", "note-1", { title: "Offline Note" });

    expect(item.id).toBeDefined();
    expect(offlineSyncEngine.getQueueLength()).toBeGreaterThanOrEqual(1);
  });

  it("should process sync queue when network turns ONLINE", async () => {
    offlineSyncEngine.setNetworkStatus("ONLINE");
    const result = await offlineSyncEngine.triggerSync();

    expect(result.synced).toBeGreaterThanOrEqual(0);
    expect(offlineSyncEngine.getQueueLength()).toBe(0);
  });
});
