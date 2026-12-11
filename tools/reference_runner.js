// Runs the visualizer's instrumented reference implementations under the
// sortlab runner contract, plus a third output line with operation counts:
//
//   node reference_runner.js <algorithm-id> <input-file> <warmups> <repeats>
//   line 1: elapsed nanoseconds per repeat (instrumented, not a benchmark)
//   line 2: sorted output
//   line 3: JSON operation counts
"use strict";

const fs = require("fs");
const path = require("path");
const { ALGORITHMS, trace, emptyCounts, applyEvent } = require(
  path.join(__dirname, "..", "site", "js", "algorithms.js"),
);

const REPLAY_CHECK_MAX_N = 1000;

// The visualizer animates by replaying recorded events. Check that a replay
// reproduces both the sorted output and the counts of an unrecorded run.
function checkReplay(algoId, data, expected) {
  const recorded = trace(algoId, data, { record: true });
  const arr = data.slice();
  const counts = emptyCounts();
  for (let k = 0; k < recorded.eventCount; k++) applyEvent(arr, recorded.events, k, counts);
  if (arr.join(" ") !== expected.output.join(" ")) return "replayed array differs from output";
  if (JSON.stringify(counts) !== JSON.stringify(expected.counts)) return "replayed counts differ";
  return null;
}

function main(argv) {
  if (argv.length !== 4) {
    process.stderr.write("usage: reference_runner.js <algorithm-id> <input-file> <warmups> <repeats>\n");
    return 2;
  }
  const [algoId, inputPath] = argv;
  const warmups = Number(argv[2]);
  const repeats = Number(argv[3]);
  if (!Object.prototype.hasOwnProperty.call(ALGORITHMS, algoId)) {
    process.stderr.write(`unknown algorithm: ${algoId}\n`);
    return 2;
  }
  const text = fs.readFileSync(inputPath, "ascii").trim();
  const data = text === "" ? [] : text.split(/\s+/).map(Number);

  for (let w = 0; w < warmups; w++) trace(algoId, data);
  const times = [];
  let result = trace(algoId, data);
  for (let r = 0; r < repeats; r++) {
    const start = process.hrtime.bigint();
    result = trace(algoId, data);
    times.push(process.hrtime.bigint() - start);
  }
  if (data.length <= REPLAY_CHECK_MAX_N) {
    const problem = checkReplay(algoId, data, result);
    if (problem) {
      process.stderr.write(`${algoId}: ${problem}\n`);
      return 1;
    }
  }
  process.stdout.write(`${times.join(" ")}\n${result.output.join(" ")}\n${JSON.stringify(result.counts)}\n`);
  return 0;
}

process.exitCode = main(process.argv.slice(2));
