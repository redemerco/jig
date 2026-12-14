import { describe, expect, it } from "vitest";

import { isOnlyMouseModes, wheelSequence } from "./mouseOverride";

describe("mouse de herdr", () => {
  it("ignora solo los pedidos que son todos de mouse", () => {
    expect(isOnlyMouseModes([1000])).toBe(true);
    expect(isOnlyMouseModes([1002, 1006])).toBe(true);
    expect(isOnlyMouseModes([1049])).toBe(false);
    expect(isOnlyMouseModes([1049, 1000])).toBe(false);
    expect(isOnlyMouseModes([])).toBe(false);
  });

  it("arma la rueda en SGR", () => {
    expect(wheelSequence(true, 3, 7)).toBe("\x1b[<64;3;7M");
    expect(wheelSequence(false, 1, 1)).toBe("\x1b[<65;1;1M");
  });
});
