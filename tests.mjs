import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
test("public metadata", () => {
  for (const file of ["logo.svg", "robots.txt", "sitemap.xml", "404.html"])
    assert.ok(fs.statSync("public/" + file).size);
});
import { initial, slots, check, total } from "./logic.mjs";
test("discount before shipping", () =>
  assert.equal(total(10000, "DEMO10", 1800), 10800));
test("six compatibility rules", () => {
  assert.equal(initial.length, 65);
  assert.equal(check(slots.map((c) => initial[c * 5])).errors.length, 0);
  assert.equal(
    check([13, 9, 15, 21, 25, 51, 57, 60].map((id) => initial[id])).errors
      .length,
    6,
  );
});
