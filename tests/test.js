const assert = require("node:assert");
const {
  parseStations,
  stationValue,
  countInversions,
  buildMatrix,
  getTopologicalOrder,
  hasDependencies,
  DEFAULT_IDS,
  DEFAULT_MATRIX,
} = require("../app.js");

const passed = (label) => console.log(`  PASS: ${label}`);
const failed = (label, err) => {
  console.error(`  FAIL: ${label}`);
  console.error(`    ${err.message}`);
  process.exitCode = 1;
};

const test = (label, fn) => {
  try {
    fn();
    passed(label);
  } catch (err) {
    failed(label, err);
  }
};

test("parseStations - parses comma-separated IDs", () => {
  const result = parseStations("QA, FM, BT");
  assert.deepStrictEqual(result, ["QA", "FM", "BT"]);
});

test("parseStations - handles spaces and newlines", () => {
  const result = parseStations("QA FM\nBT  HX");
  assert.deepStrictEqual(result, ["QA", "FM", "BT", "HX"]);
});

test("parseStations - filters invalid entries", () => {
  const result = parseStations("Q, FM, BTT, AB, 12");
  assert.deepStrictEqual(result, ["FM", "AB"]);
});

test("parseStations - lowercases are uppercased", () => {
  const result = parseStations("qa, fm");
  assert.deepStrictEqual(result, ["QA", "FM"]);
});

test("parseStations - empty input returns empty array", () => {
  assert.deepStrictEqual(parseStations(""), []);
});

test("stationValue - computes ASCII sum", () => {
  assert.strictEqual(stationValue("AA"), 130);
  assert.strictEqual(stationValue("QA"), 146); // Q=81, A=65 -> 146
  assert.strictEqual(stationValue("ZZ"), 180);
});

test("countInversions - sorted array has 0 inversions", () => {
  assert.strictEqual(countInversions([5, 10, 15, 20]), 0);
});

test("countInversions - reversed array has n*(n-1)/2 inversions", () => {
  assert.strictEqual(countInversions([4, 3, 2, 1]), 6);
});

test("countInversions - single element has 0 inversions", () => {
  assert.strictEqual(countInversions([42]), 0);
});

test("countInversions - partially disordered", () => {
  assert.strictEqual(countInversions([2, 1, 4, 3]), 2);
});

test("buildMatrix - creates NxN zero matrix", () => {
  const matrix = buildMatrix(3);
  assert.strictEqual(matrix.length, 3);
  matrix.forEach((row) => {
    assert.strictEqual(row.length, 3);
    row.forEach((cell) => assert.strictEqual(cell, 0));
  });
});

test("hasDependencies - true when matrix has a 1", () => {
  assert.strictEqual(hasDependencies([[0, 1], [0, 0]]), true);
});

test("hasDependencies - false for all-zero matrix", () => {
  assert.strictEqual(hasDependencies([[0, 0], [0, 0]]), false);
});

test("getTopologicalOrder - simple chain", () => {
  const order = ["A", "B", "C"];
  const matrix = [
    [0, 1, 0], // A -> B
    [0, 0, 1], // B -> C
    [0, 0, 0],
  ];
  const result = getTopologicalOrder(order, matrix);
  assert.deepStrictEqual(result.order, ["A", "B", "C"]);
  assert.strictEqual(result.hasCycle, false);
});

test("getTopologicalOrder - detects cycle", () => {
  const order = ["X", "Y", "Z"];
  const matrix = [
    [0, 1, 0], // X -> Y
    [0, 0, 1], // Y -> Z
    [0, 1, 0], // Z -> Y (cycle)
  ];
  const result = getTopologicalOrder(order, matrix);
  assert.strictEqual(result.hasCycle, true);
});

test("getTopologicalOrder - no dependencies returns all in order", () => {
  const order = ["P", "Q", "R"];
  const matrix = buildMatrix(3);
  const result = getTopologicalOrder(order, matrix);
  assert.deepStrictEqual(result.order, ["P", "Q", "R"]);
  assert.strictEqual(result.hasCycle, false);
});

test("DEFAULT_IDS - all 14 IDs are valid two-letter codes", () => {
  DEFAULT_IDS.forEach((id) => {
    assert.match(id, /^[A-Z]{2}$/);
  });
});

test("DEFAULT_MATRIX - matches ID count and produces valid topo order", () => {
  assert.strictEqual(DEFAULT_MATRIX.length, DEFAULT_IDS.length);
  DEFAULT_MATRIX.forEach((row) => assert.strictEqual(row.length, DEFAULT_IDS.length));
  const result = getTopologicalOrder(DEFAULT_IDS, DEFAULT_MATRIX);
  assert.strictEqual(result.hasCycle, false);
  assert.strictEqual(result.order.length, DEFAULT_IDS.length);
});

console.log("\nTest run complete.");
if (process.exitCode) {
  console.log("Some tests failed.");
} else {
  console.log("All tests passed.");
}
