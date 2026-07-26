import { describe, it, expect } from "vitest";
import { pluginManager, ASPPlugin } from "@/lib/plugins/plugin-manager";

describe("ASP Plugin Manager & Extension Architecture", () => {
  it("should register and activate a plugin", async () => {
    const samplePlugin: ASPPlugin = {
      manifest: {
        id: "google-drive-sync",
        name: "Google Drive Cloud Storage Sync",
        version: "1.0.0",
        description: "Sync documents directly with Google Drive",
        author: "ASP Open Source Community",
        permissions: ["read_documents", "write_documents"],
      },
    };

    const registered = await pluginManager.registerPlugin(samplePlugin);
    expect(registered).toBe(true);

    const active = pluginManager.getActivePlugins();
    expect(active.some((p) => p.id === "google-drive-sync")).toBe(true);
  });

  it("should unregister and deactivate a plugin cleanly", async () => {
    const unregistered = await pluginManager.unregisterPlugin("google-drive-sync");
    expect(unregistered).toBe(true);

    const active = pluginManager.getActivePlugins();
    expect(active.some((p) => p.id === "google-drive-sync")).toBe(false);
  });
});
