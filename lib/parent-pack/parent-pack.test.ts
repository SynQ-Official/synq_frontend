import { describe, expect, it } from "vitest";
import { clampRoom, DEFAULT_ROOM, kelvinToHex, moveItem, presetById, ROOM_LIMITS, ROOM_PRESETS, rotateItem, sceneLighting, toRoom } from "./room";

describe("room planner", () => {
  it("has five presets that each change the scene", () => {
    expect(ROOM_PRESETS.map((p) => p.id)).toEqual(["calm-corner", "organized-desk", "soft-lighting", "minimal-distraction", "balanced"]);
    for (const preset of ROOM_PRESETS) {
      const changed = JSON.stringify(preset.config) !== JSON.stringify(DEFAULT_ROOM);
      expect(changed, preset.id).toBe(true);
    }
    expect(presetById("minimal-distraction")!.config.decor).toBe(false);
    expect(presetById("minimal-distraction")!.config.items.calmCorner.visible).toBe(false);
  });

  it("keeps furniture inside the walls when the room shrinks or a piece moves", () => {
    const small = clampRoom({ ...DEFAULT_ROOM, width: 1, depth: 99 });
    expect(small.width).toBe(ROOM_LIMITS.minSize);
    expect(small.depth).toBe(ROOM_LIMITS.maxSize);
    const moved = moveItem(DEFAULT_ROOM, "bed", { x: 50 });
    expect(moved.items.bed.x).toBe(DEFAULT_ROOM.width / 2 - 0.5); // bed is 1 m wide
    const turned = rotateItem(DEFAULT_ROOM, "bed");
    expect(turned.items.bed.rotation).toBe(90);
    expect(rotateItem(rotateItem(rotateItem(turned, "bed"), "bed"), "bed").items.bed.rotation).toBe(0);
  });

  it("restores a saved room and falls back to the default for anything else", () => {
    const saved = toRoom(JSON.parse(JSON.stringify(presetById("calm-corner")!.config)));
    expect(saved).toEqual(presetById("calm-corner")!.config);
    expect(toRoom(null)).toEqual(DEFAULT_ROOM);
    expect(toRoom({ width: 3 })).toEqual(DEFAULT_ROOM);
  });

  it("simulates light colour and night mode", () => {
    expect(kelvinToHex(6600)).toBe("#ffffff");
    const warm = kelvinToHex(2700);
    expect(parseInt(warm.slice(1, 3), 16)).toBeGreaterThan(parseInt(warm.slice(5, 7), 16)); // more red than blue
    const night = sceneLighting({ mode: "night", intensity: 1.5, temperature: 6000, ceiling: true });
    expect(night.ceiling).toBe(0);
    expect(night.color).toBe(kelvinToHex(2400));
    expect(sceneLighting({ mode: "work", intensity: 1, temperature: 4000, ceiling: true }).lamp).toBeGreaterThan(sceneLighting({ mode: "soft", intensity: 1, temperature: 4000, ceiling: true }).lamp);
  });
});
