import { describe, expect, it } from "vitest";
import { LOCALES, messages } from "../src";

function keys(o: object, p = ""): string[] {
  return Object.entries(o).flatMap(([k, v]) => (typeof v === "object" ? keys(v, p + k + ".") : [p + k]));
}

describe("çeviriler", () => {
  it("her dilde aynı anahtarlar var", () => {
    const base = keys(messages.tr).sort();
    for (const l of LOCALES) expect(keys(messages[l]).sort()).toEqual(base);
  });
});
