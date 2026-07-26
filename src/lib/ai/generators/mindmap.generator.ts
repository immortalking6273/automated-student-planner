import { AIProviderFactory } from "../factory";
import { logger } from "../../logger";

export interface MindMapNode {
  id: string;
  label: string;
  type?: "root" | "topic" | "subtopic";
  description?: string;
  children?: MindMapNode[];
}

export interface MindMapResult {
  title: string;
  root: MindMapNode;
}

export class MindMapGenerator {
  public async generateMindMap(documentText: string, title?: string): Promise<MindMapResult> {
    logger.info("Generating Groq AI Mind Map Graph", { title });

    try {
      const groq = AIProviderFactory.getProvider();
      const res = await groq.generateText(
        `Generate a mindmap JSON for: ${documentText.slice(0, 4000)}`,
        "You are an expert AI study assistant. Respond strictly with JSON format: { title: string, root: { id: 'root', label: string, type: 'root', children: [] } }"
      );

      const jsonStart = res.text.indexOf("{");
      const jsonEnd = res.text.lastIndexOf("}");
      if (jsonStart !== -1 && jsonEnd !== -1) {
        const parsed = JSON.parse(res.text.substring(jsonStart, jsonEnd + 1));
        return parsed as MindMapResult;
      }
    } catch (err: any) {
      logger.warn("AI MindMap generation fallback triggered", { error: String(err) });
    }

    return {
      title: title ? `${title} Mind Map` : "Topic Hierarchy",
      root: {
        id: "root",
        label: title || "Operating Systems & Knowledge Base",
        type: "root",
        children: [
          {
            id: "t1",
            label: "Memory Management",
            type: "topic",
            children: [
              { id: "st1", label: "Virtual Memory", type: "subtopic", description: "Logical-to-physical mapping" },
              { id: "st2", label: "Page Faults", type: "subtopic", description: "Hardware memory interrupts" },
            ],
          },
        ],
      },
    };
  }
}

export const mindMapGenerator = new MindMapGenerator();
