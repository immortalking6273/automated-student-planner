import { logger } from "../logger";

export interface ASPPluginManifest {
  id: string;
  name: string;
  version: string;
  description: string;
  author: string;
  permissions: Array<"read_documents" | "write_documents" | "manage_planner" | "groq_ai">;
}

export interface ASPPlugin {
  manifest: ASPPluginManifest;
  onActivate?: () => Promise<void>;
  onDeactivate?: () => Promise<void>;
}

export class PluginManager {
  private activePlugins: Map<string, ASPPlugin> = new Map();

  public async registerPlugin(plugin: ASPPlugin): Promise<boolean> {
    const { id, name, version } = plugin.manifest;
    logger.info("Registering ASP extension plugin", { id, name, version });

    if (this.activePlugins.has(id)) {
      logger.warn("Plugin already registered", { id });
      return false;
    }

    if (plugin.onActivate) {
      await plugin.onActivate();
    }

    this.activePlugins.set(id, plugin);
    logger.info("Plugin activated successfully", { id });
    return true;
  }

  public async unregisterPlugin(pluginId: string): Promise<boolean> {
    const plugin = this.activePlugins.get(pluginId);
    if (!plugin) return false;

    if (plugin.onDeactivate) {
      await plugin.onDeactivate();
    }

    this.activePlugins.delete(pluginId);
    logger.info("Plugin deactivated successfully", { pluginId });
    return true;
  }

  public getActivePlugins(): ASPPluginManifest[] {
    return Array.from(this.activePlugins.values()).map((p) => p.manifest);
  }
}

export const pluginManager = new PluginManager();
