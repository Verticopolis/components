import { afterEach, describe, expect, it } from "vitest";
import { CAST, LOOK, LOOKS, STAFF_LOOK, castIndex, crewIndex, setCast, type StaffRole } from "./cast";
import { drawPerson, type Look } from "./people";

/** Every fillRect a drawing makes, with its color. */
function rects(look: Look, o: Parameters<typeof drawPerson>[4] = { lit: false, pose: "stand" }): string[] {
  const out: string[] = [];
  let fill = "";
  const ctx = {
    set fillStyle(v: string) {
      fill = v;
    },
    fillRect: (x: number, y: number, w: number, h: number) => out.push(`${fill} ${x},${y} ${w}x${h}`),
  } as unknown as CanvasRenderingContext2D;
  drawPerson(ctx, 10, 40, look, o);
  return out;
}

const plain: Look = {
  skin: "#E8C9A0",
  hair: "#5A3A26",
  hairStyle: "short",
  top: "#3A3C44",
  topKind: "suit",
  bottom: "#3A3C44",
  shoe: "#1E1A1A",
  build: "average",
  height: "tall",
  carry: "none",
};
const dressed = (i: number): Look => ({ ...plain, top: `#1010${(16 + i).toString(16)}` });
const staff = (top: string): Record<StaffRole, Look> => ({
  housekeeper: { ...plain, topKind: "uniform", top, carry: "cart", skirt: true },
  security: { ...plain, topKind: "uniform", top: "#202040", carry: "flashlight" },
  maintenance: { ...plain, topKind: "uniform", top: "#404020" },
  thief: { ...plain, topKind: "tee", top: "#303030", carry: "sack" },
});

afterEach(() => setCast(null));

describe("setCast", () => {
  it("dresses every figure index in the new clothes, in place", () => {
    const before = LOOKS.map((l) => ({ ...l }));
    const civilians = Array.from({ length: CAST.length }, (_, i) => dressed(i));
    const castRef = CAST;
    const looksRef = LOOKS;
    setCast({ civilians, staff: staff("#2A2A30") });
    // Readers keep the arrays they imported, so a figure index finds the new look.
    expect(CAST).toBe(castRef);
    expect(LOOKS).toBe(looksRef);
    expect(LOOKS).toHaveLength(before.length);
    expect(LOOKS[castIndex(3)]).toBe(civilians[3]);
    expect(LOOKS[LOOK.security]).toBe(STAFF_LOOK.security);
    expect(STAFF_LOOK.security.top).toBe("#202040");
    expect(LOOKS[LOOK.thief].carry).toBe("sack");
    // The crew keeps its faces in the new housekeeper's uniform, with carts and then vacuums.
    const crew = LOOKS[crewIndex(1, false)];
    expect(crew.top).toBe("#2A2A30");
    expect(crew.hair).toBe(before[crewIndex(1, false)].hair);
    expect(LOOKS[crewIndex(1, true)].carry).toBe("vacuum");
  });

  it("puts every look back as it was with null", () => {
    const before = LOOKS.map((l) => ({ ...l }));
    const staffBefore = { ...STAFF_LOOK };
    setCast({ civilians: Array.from({ length: CAST.length }, (_, i) => dressed(i)), staff: staff("#111111") });
    setCast(null);
    expect(LOOKS.map((l) => ({ ...l }))).toEqual(before);
    expect({ ...STAFF_LOOK }).toEqual(staffBefore);
  });

  it("refuses a cast of another size, leaving the old one", () => {
    const first = CAST[0];
    expect(() => setCast({ civilians: [plain], staff: staff("#111111") })).toThrow(/1 civilians/);
    expect(CAST[0]).toBe(first);
  });
});

describe("period clothes", () => {
  it("draws each hat in the hat's color over the head, and no hat on bare hair", () => {
    for (const hairStyle of ["fedora", "bowler", "cloche", "newsboy"] as const) {
      const r = rects({ ...plain, hairStyle, hat: "#123456" });
      expect(
        r.some((l) => l.startsWith("#123456")),
        hairStyle,
      ).toBe(true);
    }
    expect(rects({ ...plain, hat: "#123456" }).some((l) => l.startsWith("#123456"))).toBe(false);
  });

  it("drops a long skirt further down the legs than a short one", () => {
    const skirt = (longSkirt: boolean) =>
      rects({ ...plain, skirt: true, longSkirt, bottom: "#AA0000" }).filter((l) => l.startsWith("#AA0000"));
    const rows = (r: string[]) => Math.max(...r.map((l) => Number(l.split(" ")[2].split("x")[1])));
    expect(rows(skirt(true))).toBeGreaterThan(rows(skirt(false)));
  });

  it("hangs an overcoat over the legs, an apron over a uniform, and a paper in hand", () => {
    const coat = rects({ ...plain, coat: true, top: "#556677" });
    const noCoat = rects({ ...plain, top: "#556677" });
    expect(coat.filter((l) => l.startsWith("#556677")).length).toBeGreaterThan(
      noCoat.filter((l) => l.startsWith("#556677")).length,
    );
    expect(rects({ ...plain, topKind: "uniform", apron: true }).some((l) => l.startsWith("#EDEBE6"))).toBe(true);
    expect(rects({ ...plain, topKind: "uniform" }).some((l) => l.startsWith("#EDEBE6"))).toBe(false);
    expect(rects({ ...plain, carry: "newspaper" }).some((l) => l.startsWith("#E8E2D0"))).toBe(true);
  });

  it("paints a vacuum's bag in the carry color when one is set", () => {
    const o = { lit: false, pose: "push" as const };
    expect(rects({ ...plain, carry: "vacuum" }, o).some((l) => l.startsWith("#B03A6A"))).toBe(true);
    expect(rects({ ...plain, carry: "vacuum", carryColor: "#5A4A3A" }, o).some((l) => l.startsWith("#5A4A3A"))).toBe(
      true,
    );
  });
});
