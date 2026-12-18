import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const entrypoint = fileURLToPath(new URL("./main.ts", import.meta.url));

function run(input: unknown): unknown {
  const result = spawnSync(process.execPath, [entrypoint], {
    input: JSON.stringify(input),
    encoding: "utf8",
  });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

test("empty array stays empty", () => {
  assert.deepEqual(run([]), []);
});

test("keeps the first record for a duplicated id", () => {
  assert.deepEqual(
    run([
      { id: 2, name: "first" },
      { id: 2, name: "second" },
      { id: 2, name: "third" },
    ]),
    [{ id: 2, name: "first" }],
  );
});

test("sorts negative and positive ids numerically", () => {
  assert.deepEqual(
    run([{ id: 10 }, { id: -3 }, { id: 0 }, { id: -20 }, { id: 2 }]),
    [{ id: -20 }, { id: -3 }, { id: 0 }, { id: 2 }, { id: 10 }],
  );
});

test("preserves every field, nested values included", () => {
  assert.deepEqual(
    run([
      { id: 1, name: "a", tags: ["x", "y"], meta: { ok: true, n: null } },
      { id: 1, name: "dupe" },
    ]),
    [{ id: 1, name: "a", tags: ["x", "y"], meta: { ok: true, n: null } }],
  );
});

test("orders safe-integer boundaries exactly", () => {
  const max = Number.MAX_SAFE_INTEGER;
  const min = Number.MIN_SAFE_INTEGER;
  assert.deepEqual(
    run([{ id: max }, { id: min }, { id: max - 1 }, { id: min + 1 }, { id: 0 }]),
    [{ id: min }, { id: min + 1 }, { id: 0 }, { id: max - 1 }, { id: max }],
  );
});
