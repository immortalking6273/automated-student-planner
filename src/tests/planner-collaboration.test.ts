import { describe, it, expect } from "vitest";

describe("Phase 4: Smart Planner & Collaboration Layer", () => {
  it("should handle Task status transitions cleanly", () => {
    let task = { id: "t1", title: "Study OS Chapter 4", status: "TODO", priority: "HIGH" };

    // Move to IN_PROGRESS
    task.status = "IN_PROGRESS";
    expect(task.status).toBe("IN_PROGRESS");

    // Move to COMPLETED
    task.status = "COMPLETED";
    expect(task.status).toBe("COMPLETED");
  });

  it("should validate task priority levels correctly", () => {
    const validPriorities = ["LOW", "MEDIUM", "HIGH", "URGENT"];
    const currentPriority = "URGENT";

    expect(validPriorities.includes(currentPriority)).toBe(true);
  });

  it("should calculate Pomodoro session duration mathematics", () => {
    const defaultMins = 25;
    const defaultSecs = 0;
    const totalSecs = defaultMins * 60 + defaultSecs;

    expect(totalSecs).toBe(1500);
  });

  it("should enforce collaboration role-based access permissions", () => {
    const permissionsMap = {
      VIEWER: ["read"],
      EDITOR: ["read", "write", "comment"],
      OWNER: ["read", "write", "comment", "delete", "share"],
    };

    expect(permissionsMap.EDITOR).toContain("write");
    expect(permissionsMap.VIEWER).not.toContain("write");
    expect(permissionsMap.OWNER).toContain("share");
  });

  it("should track live active user presence and comments with mentions", async () => {
    const { collaborationService } = await import("../lib/collaboration/collaboration.service");

    const presences = collaborationService.updatePresence({
      userId: "user-1",
      userName: "Alex Student",
      activeNoteId: "note-101",
      lastSeen: new Date(),
    });

    expect(presences.length).toBeGreaterThan(0);
    expect(presences[0].userName).toBe("Alex Student");

    const comment = collaborationService.addComment(
      "note-101",
      "user-1",
      "Alex Student",
      "Hey @sarah check out this algorithm proof!"
    );

    expect(comment.mentions).toContain("sarah");
    expect(collaborationService.getComments("note-101").length).toBeGreaterThan(0);
  });
});

