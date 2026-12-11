// JavaScript (Node.js) runner for the sortlab contract.
//
// usage: node run.js <algorithm-id> <input-file> <warmups> <repeats>
// Each algorithm lives in sorts/<algorithm_id_with_underscores>.js and exports
// a function sort(a) that sorts the array of numbers `a` in place.
"use strict";

const fs = require("fs");
const path = require("path");

function main(argv) {
  if (argv.length !== 4) {
    process.stderr.write("usage: run.js <algorithm-id> <input-file> <warmups> <repeats>\n");
    return 2;
  }
  const [algoId, inputPath] = argv;
  const warmups = Number(argv[2]);
  const repeats = Number(argv[3]);

  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(algoId)) {
    process.stderr.write(`invalid algorithm id: ${algoId}\n`);
    return 2;
  }
  const file = path.join(__dirname, "sorts", algoId.replace(/-/g, "_") + ".js");
  if (!fs.existsSync(file)) {
    process.stderr.write(`unknown algorithm: ${algoId}\n`);
    return 2;
  }
  const sort = require(file);

  const text = fs.readFileSync(inputPath, "ascii").trim();
  const data = text === "" ? [] : text.split(/\s+/).map(Number);

  for (let w = 0; w < warmups; w++) sort(data.slice());

  const times = [];
  let a = data.slice();
  for (let r = 0; r < repeats; r++) {
    a = data.slice();
    const start = process.hrtime.bigint();
    sort(a);
    times.push(process.hrtime.bigint() - start);
  }

  process.stdout.write(times.join(" ") + "\n" + a.join(" ") + "\n");
  return 0;
}

process.exitCode = main(process.argv.slice(2));
