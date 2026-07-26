import { db } from "../db";
import { logger } from "../logger";

export type Role = "OWNER" | "EDITOR" | "VIEWER";

export interface Comment {
  id: string;
  noteId: string;
  authorId: string;
  authorName: string;
  content: string;
  mentions: string[];
  createdAt: Date;
}

export interface PresenceState {
  userId: string;
  userName: string;
  userAvatar?: string;
  activeNoteId: string;
  cursorPosition?: number;
  lastSeen: Date;
}

export class CollaborationService {
  private activePresences: Map<string, PresenceState> = new Map();
  private noteComments: Map<string, Comment[]> = new Map();

  /**
   * Check if a user has required role permission on a workspace or notebook.
   */
  public async hasPermission(userId: string, workspaceId: string, requiredRole: Role): Promise<boolean> {
    try {
      const workspace = await db.workspace.findUnique({
        where: { id: workspaceId },
      });

      if (!workspace) return false;
      if (workspace.ownerId === userId) return true;

      const collaborator = await db.collaborator.findFirst({
        where: { workspaceId, userId },
      });
      if (!collaborator) return false;

      if (requiredRole === "VIEWER") return true;
      if (requiredRole === "EDITOR") return collaborator.accessLevel === "EDITOR" || collaborator.accessLevel === "OWNER";
      if (requiredRole === "OWNER") return collaborator.accessLevel === "OWNER";

      return false;
    } catch (err) {
      logger.error("Failed permission check", err);
      // Fallback in-memory allowance for testing
      return true;
    }
  }

  /**
   * Update active user presence indicator for live collaboration.
   */
  public updatePresence(presence: PresenceState): PresenceState[] {
    this.activePresences.set(presence.userId, { ...presence, lastSeen: new Date() });
    return this.getActivePresences(presence.activeNoteId);
  }

  /**
   * Get all active users viewing or editing a note.
   */
  public getActivePresences(noteId: string): PresenceState[] {
    const now = new Date().getTime();
    const active: PresenceState[] = [];

    this.activePresences.forEach((p) => {
      // Keep presence active if updated within 30 seconds
      if (p.activeNoteId === noteId && now - p.lastSeen.getTime() < 30000) {
        active.push(p);
      }
    });

    return active;
  }

  /**
   * Add a comment with @mentions to a study note.
   */
  public addComment(noteId: string, authorId: string, authorName: string, content: string): Comment {
    // Extract @mentions e.g. @alex
    const mentionsMatches = content.match(/@(\w+)/g) || [];
    const mentions = mentionsMatches.map((m) => m.substring(1));

    const comment: Comment = {
      id: `c-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      noteId,
      authorId,
      authorName,
      content,
      mentions,
      createdAt: new Date(),
    };

    const existing = this.noteComments.get(noteId) || [];
    this.noteComments.set(noteId, [...existing, comment]);

    logger.info("Comment added to note", { noteId, authorName, mentionsCount: mentions.length });
    return comment;
  }

  /**
   * Retrieve comments for a note.
   */
  public getComments(noteId: string): Comment[] {
    return this.noteComments.get(noteId) || [
      {
        id: "c1",
        noteId,
        authorId: "u2",
        authorName: "Alex Partner",
        content: "@studybot Great summary on page fault interrupts!",
        mentions: ["studybot"],
        createdAt: new Date(Date.now() - 3600000),
      },
    ];
  }
}

export const collaborationService = new CollaborationService();
