import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";

test("pdftotext is available for PDF verification", () => {
  const result = spawnSync("pdftotext", ["-v"], { encoding: "utf8" });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
});
