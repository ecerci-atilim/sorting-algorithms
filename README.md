# Sorting Algorithms

A sandbox catalog of sorting algorithms implemented in many languages, with
shared correctness tests, cross-language benchmarks, operation counts and an
HTML page that lists, compares and animates them.

| | |
|---|---|
| Algorithms | bubble, selection, insertion, shell, comb, merge, quick (Hoare), heap, counting, radix (LSD) |
| Languages | Python, JavaScript, C, C++, Rust, Go |
| Views | catalog, algorithm × language coverage, benchmark heatmap, per-algorithm charts, visualizer (bars, dots, circle, ring, helix) |

## Quick start

Needs Python 3.10+. Each language is used only if its toolchain is on `PATH`
(`node`, `gcc`, `g++`, `cargo`, `go`); missing ones are skipped.

```sh
python tools/sortlab.py test            # build + run tests/cases.json against every implementation
python tools/sortlab.py bench --quick   # time everything (n up to 10,000), write results/latest.json
python tools/sortlab.py site            # regenerate site/data.js
```

Then open `site/index.html` in a browser. It uses classic scripts and an
embedded `data.js`, so it is meant to work straight from disk; serving the
folder also works: `python -m http.server 8765 --directory site`.

`python tools/sortlab.py all --quick` runs test, bench and site in one go.
`bench` without `--quick` goes up to n = 100,000 with a 5 s per-run budget.
Use `--lang`, `--algo`, `--dist`, `--sizes`, `--repeats` to narrow a run.

## Layout

```
algorithms.json        algorithm catalog: complexity, properties, the pinned variant
languages.json         language catalog: build and run commands
tests/cases.json       correctness cases every implementation must pass
impl/<language>/       one runner + one file per algorithm (e.g. impl/rust/src/sorts/heap_sort.rs)
site/js/algorithms.js  instrumented reference used by the visualizer and for operation counts
tools/sortlab.py       orchestrator: build, test, bench, site
tools/reference_runner.js  runs the instrumented reference under the same contract
results/latest.json    benchmark results (machine, toolchains, timings, counts)
site/                  the HTML page; site/data.js is generated
```

## Pinned variants

"Quick sort" in six languages is six different algorithms unless the details
are fixed. Every entry in `algorithms.json` has a `variant` field that fixes
them (pivot rule, partition scheme, gap sequence, buffer handling, ...), and
every implementation follows it. That is what makes timings and counts
comparable across languages. A different variant is a different catalog entry
(for example a future `quick-sort-lomuto`).

## Runner contract

Each language provides one executable that the orchestrator calls as

```
<run command> <algorithm-id> <input-file> <warmups> <repeats>
```

- `input-file`: whitespace-separated signed 32-bit integers (may be empty).
- The runner sorts a fresh copy of the input `warmups` times untimed, then
  `repeats` times timed. Only the sort call is timed; copying and I/O are not.
- stdout line 1: the `repeats` elapsed times in nanoseconds, space-separated.
- stdout line 2: the sorted output of the last run, space-separated.
- An unknown algorithm id exits with code 2 and a message on stderr.

The instrumented reference prints a third line with operation counts as JSON.

## Adding things

**An algorithm:** add an entry (with a precise `variant`) to `algorithms.json`,
then one file per language named after the id with dashes turned into
underscores, register it in that language's runner (C, C++, Rust and Go keep a
small table; Python and JavaScript load the file by name), and add an
instrumented version to `site/js/algorithms.js`. Run `test`.

**A language:** create `impl/<language>/` with a runner that follows the
contract and a source folder with one file per algorithm, then add an entry
to `languages.json` (`dir`, `srcDir`, `ext`, `requires`, `build`, `run`,
`version`). The orchestrator, tests, benchmarks and site pick it up from there.

## Notes on the numbers

- **Operation counts** (comparisons, swaps, reads, writes, auxiliary-buffer
  accesses) are deterministic and language-independent, so they are measured
  once with the instrumented reference. A swap counts as two reads and two writes.
- **Timings** depend on the machine, compiler, flags and runtime (JIT warm-up,
  GC). `results/latest.json` records the CPU, OS and toolchain versions next to
  them, but no host name, user name or paths.
- Very short runs can measure as 0 ns when they are below a timer's resolution;
  the page shows those as "≈ 0".
- Integer-only inputs cannot reveal instability, so stability is documented in
  `algorithms.json`, not tested.
