import { describe, expect, it, vi } from "vitest";
import type { MenuItemModel } from "../menuBarTemplate";
import { manualMenuModel, type ManualMenuDeps } from "./deskManualMenu";

const REPORT = "https://example.com/report";

const deps = (more: Partial<ManualMenuDeps> = {}): ManualMenuDeps => ({
  openInBrowser: vi.fn(),
  print: vi.fn(),
  exit: vi.fn(),
  find: vi.fn(),
  copyLink: vi.fn(),
  setLook: vi.fn(),
  whatsNew: vi.fn(),
  report: REPORT,
  sponsor: null,
  track: vi.fn(),
  ...more,
});

/** The Help menu's items, as label and link, or null with no Help menu. */
const helpItems = (d: ManualMenuDeps) =>
  manualMenuModel(d, "auto")
    .menus.find((m) => m.id === "dhm-help")
    ?.items.map((i) =>
      i.kind === "separator" ? "-" : `${(i as MenuItemModel).label} ${(i as MenuItemModel).href ?? ""}`.trim(),
    ) ?? null;

describe("manualMenuModel", () => {
  it("offers the sponsor link only where the game gives one, after a line", () => {
    expect(helpItems(deps({ sponsor: { label: "Sponsor the Game", href: "https://sponsor.example" } }))).toEqual([
      "What's New",
      `Report a Problem… ${REPORT}`,
      "-",
      "Sponsor the Game https://sponsor.example",
    ]);
    expect(helpItems(deps())).toEqual(["What's New", `Report a Problem… ${REPORT}`]);
  });

  it("leaves out each Help item the game has no page for, and the whole menu when none is left", () => {
    expect(helpItems(deps({ whatsNew: null }))).toEqual([`Report a Problem… ${REPORT}`]);
    expect(helpItems(deps({ whatsNew: null, report: null }))).toBeNull();
    expect(
      helpItems(deps({ whatsNew: null, report: null, sponsor: { label: "Sponsor", href: "https://s.example" } })),
    ).toEqual(["Sponsor https://s.example"]);
    expect(manualMenuModel(deps({ whatsNew: null, report: null }), "auto").menus.map((m) => m.label)).toEqual([
      "File",
      "Edit",
      "Options",
    ]);
  });

  it("reports a link item's pick by its code", () => {
    const d = deps();
    const report = manualMenuModel(d, "auto").menus.find((m) => m.id === "dhm-help")!.items[1] as MenuItemModel;
    report.onPick!(new MouseEvent("click"));
    expect(d.track).toHaveBeenCalledWith("report");
  });

  it("checks the look the page wears", () => {
    const options = manualMenuModel(deps(), "dark").menus.find((m) => m.id === "dhm-options")!;
    expect((options.items as MenuItemModel[]).map((i) => [i.label, i.checked])).toEqual([
      ["Light", false],
      ["Dark", true],
      ["Match My Device", false],
    ]);
  });
});
