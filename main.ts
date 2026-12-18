// JSON cleanup: keep the first record per id, sort by ascending id.
// One pass to dedupe plus one sort: O(n log n) time, O(n) space.
// Plain JavaScript in a .ts entrypoint, so it runs on Node 22 with or
// without type stripping.
const { readFileSync } = require("node:fs");

const input = readFileSync(0, "utf8").trim();
const records = input === "" ? [] : JSON.parse(input);

// A Map keeps the first record seen for each id and drops later duplicates.
const firstById = new Map();
for (const record of records) {
  if (!firstById.has(record.id)) {
    firstById.set(record.id, record);
  }
}

// Compare ids directly instead of subtracting, so ordering stays exact
// across the whole safe-integer range, negatives included.
const sorted = [...firstById.values()].sort((a, b) =>
  a.id < b.id ? -1 : a.id > b.id ? 1 : 0,
);

process.stdout.write(JSON.stringify(sorted));
