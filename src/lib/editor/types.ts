export type BlockType =
  | "heading_1"
  | "heading_2"
  | "heading_3"
  | "paragraph"
  | "bullet_list"
  | "number_list"
  | "todo"
  | "code"
  | "quote"
  | "callout"
  | "table"
  | "divider"
  | "image"
  | "math"
  | "embed";

export interface TableData {
  headers: string[];
  rows: string[][];
}

export interface BlockNode {
  id: string;
  type: BlockType;
  content: string;
  checked?: boolean;
  language?: string;
  calloutType?: "info" | "warning" | "tip" | "danger";
  tableData?: TableData;
  mediaUrl?: string;
  linkedPageId?: string;
}

export interface NoteAST {
  version: number;
  blocks: BlockNode[];
}
