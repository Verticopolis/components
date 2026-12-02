import { describe, expect, it } from "vitest";
import { MANUAL_COMMAND_TYPE, MANUAL_PAGE_TYPE, readManualCommand, readPageMessage } from "./deskManualProtocol";

describe("readPageMessage", () => {
  it("reads a page message and refuses anything else", () => {
    expect(readPageMessage({ type: MANUAL_PAGE_TYPE, path: "/rooms/", title: "Rooms", look: "light" })).toEqual({
      type: MANUAL_PAGE_TYPE,
      path: "/rooms/",
      title: "Rooms",
      look: "light",
    });
    for (const bad of [
      null,
      "text",
      { type: "other", path: "/", title: "" },
      { type: MANUAL_PAGE_TYPE, path: 3, title: "" },
      { type: MANUAL_PAGE_TYPE, path: "https://elsewhere.example/", title: "" },
      { type: MANUAL_PAGE_TYPE, path: "//elsewhere.example/", title: "" },
      { type: MANUAL_PAGE_TYPE, path: "/\\elsewhere.example/", title: "" },
      { type: MANUAL_PAGE_TYPE, path: "/rooms\\..\\secret", title: "" },
      { type: MANUAL_PAGE_TYPE, path: "/\t/elsewhere.example/x", title: "" },
      { type: MANUAL_PAGE_TYPE, path: "/.\t./secret/", title: "" },
      { type: MANUAL_PAGE_TYPE, path: "/rooms/\n/secret/", title: "" },
      { type: MANUAL_PAGE_TYPE, path: "/rooms/\r", title: "" },
      { type: MANUAL_PAGE_TYPE, path: "/../secret/", title: "" },
      { type: MANUAL_PAGE_TYPE, path: "/rooms/./hotels/", title: "" },
      { type: MANUAL_PAGE_TYPE, path: "/rooms/..", title: "" },
      { type: MANUAL_PAGE_TYPE, path: "/%2E%2e/secret/", title: "" },
      { type: MANUAL_PAGE_TYPE, path: "/rooms/.%2e/secret/", title: "" },
    ])
      expect(readPageMessage(bad)).toBeNull();
  });

  it("keeps dots that are not whole segments, and dots after the path's own part", () => {
    for (const path of ["/rooms/hotels.html", "/.well/", "/rooms/...", "/rooms/?back=../", "/rooms/#../top"])
      expect(readPageMessage({ type: MANUAL_PAGE_TYPE, path, title: "" })!.path).toBe(path);
  });

  it("reads a missing or unknown look as the device's own", () => {
    expect(readPageMessage({ type: MANUAL_PAGE_TYPE, path: "/", title: "" })!.look).toBe("auto");
    expect(readPageMessage({ type: MANUAL_PAGE_TYPE, path: "/", title: "", look: "sepia" })!.look).toBe("auto");
  });

  it("keeps a long title short", () => {
    expect(readPageMessage({ type: MANUAL_PAGE_TYPE, path: "/", title: "x".repeat(500) })!.title).toHaveLength(200);
  });
});

describe("readManualCommand", () => {
  it("reads print, find and a known look, and refuses anything else", () => {
    const command = (rest: object) => ({ type: MANUAL_COMMAND_TYPE, ...rest });
    expect(readManualCommand(command({ command: "print" }))).toEqual(command({ command: "print" }));
    expect(readManualCommand(command({ command: "find" }))).toEqual(command({ command: "find" }));
    expect(readManualCommand(command({ command: "look", look: "dark" }))).toEqual(
      command({ command: "look", look: "dark" }),
    );
    for (const bad of [
      null,
      "print",
      { type: MANUAL_PAGE_TYPE, command: "print" },
      command({ command: "eval" }),
      command({ command: "look", look: "sepia" }),
      command({ command: "look" }),
    ])
      expect(readManualCommand(bad)).toBeNull();
  });
});
