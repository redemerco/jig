import { describe, expect, it } from "vitest";

import { liveTerminalKeys } from "./keys";
import { leaf, type SplitNode } from "./splitLayout";

describe("keys de terminales (herdr)", () => {
  it("incluye la principal, los splits y las extra de la config de cada proyecto", () => {
    const splits: Record<string, SplitNode> = {
      Atlas: { kind: "split", dir: "row", ratio: 0.5, a: leaf("main"), b: leaf("split:1") },
    };
    const config = {
      groups: [],
      projects: [
        { name: "Atlas", path: "/p/atlas", extra_panes: ["npm run dev"] },
        { name: "Builder", path: "/b/Builder", bot: true },
      ],
    };
    expect(liveTerminalKeys(config, splits)).toEqual([
      "/p/atlas/main",
      "/p/atlas/split:1",
      "/p/atlas/cfg:0:npm run dev",
      "/b/Builder/main",
    ]);
  });
});
