# Sorting Algorithms

A sandbox catalog of sorting algorithms implemented in many languages, with
shared correctness tests, cross-language benchmarks, operation counts and an
HTML page that lists, compares and animates them.

| | |
|---|---|
| Algorithms | bubble, cocktail shaker, gnome, selection, pancake, cycle, insertion, shell, comb, merge, quick (Hoare), heap, counting, pigeonhole, radix (LSD), gravity (bead) |
| Languages | Python, JavaScript, C, C++, Rust, Go, Java, C#, Julia, MATLAB, GNU Octave; C and C++ also built with Clang |
| Views | catalog, algorithm × language coverage, benchmark heatmap, per-algorithm charts, visualizer (bars, color bars, dots, spiral, circle, chords, ring, mesh; optional sound) |

## Quick start

Needs Python 3.10+. Each language is used only if its toolchain is found
(`node`, `gcc`, `g++`, `clang`, `clang++`, `cargo`, `go`, `javac` + `java`,
`dotnet`, `julia`, `matlab`, `octave-cli`); missing ones are skipped. Tools are
looked up on `PATH`, and for some languages first in their usual install folders
(`toolDirs` in `languages.json`), so a JDK wins over an older Java runtime on
`PATH` and Octave and Julia work without being added to it.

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

"Quick sort" in eleven languages is eleven different algorithms unless the details
are fixed. Every entry in `algorithms.json` has a `variant` field that fixes
them (pivot rule, partition scheme, gap sequence, buffer handling, ...), and
every implementation follows it. That is what makes timings and counts
comparable across languages. A different variant is a different catalog entry
(for example a future `quick-sort-lomuto`).

Some entries only work on a modest value range. Counting, pigeonhole and gravity
sort allocate one counter, list or bead column per possible value, so they skip
the `int32-extremes` test case. Gravity sort also does work proportional to n
times the value range, so it skips the two wide-range generated cases and is
benchmarked up to n = 10,000 like the quadratic sorts (the benchmark inputs take
values in [0, n), which makes it quadratic there too). It rebuilds values from
bead counts instead of moving them, the only entry that does.

Gravity sort drops its beads one rod (value level) at a time and writes the new
row heights into the array after each rod, so the visualizer shows the bars
pouring toward the end. A faster form counts the beads per rod in a separate
array and writes each value once at the end; it sorts just as well but shows
nothing until the last pass, so it is not the pinned variant.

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

**Batch mode.** MATLAB takes seconds to start, so instead of `run` its entry in
`languages.json` has a `batch` command: the orchestrator writes all the runs of a
test, or of one benchmark size, to a tab-separated jobs file (algorithm id, input
file, warmups, repeats, output file) and starts MATLAB once. Each output file gets
what stdout would hold, or a line starting with `error:`; there are no exit codes
per job. By hand, `sortlab_run heap-sort input.txt 1 3` in MATLAB runs one job and
prints the result. Octave runs the same `.m` files the same way, and Julia, which
compiles every function on its first call, uses batch mode too (`julia run.jl
--batch <jobs>`; `julia run.jl <id> <file> <warmups> <repeats>` runs one job).
Octave and Julia are slow to run rather than to start, so their tests start one
batch per algorithm in parallel (`parallelTests`).

## Adding things

**An algorithm:** add an entry (with a precise `variant`) to `algorithms.json`,
then one file per language named after the id with dashes turned into
underscores, register it in that language's runner (C, C++, Rust, Go, Java, C#
and Julia keep a small table; Python, JavaScript and MATLAB/Octave load the file
by name), and add an
instrumented version to `site/js/algorithms.js`. Run `test`.

**A language:** create `impl/<language>/` with a runner that follows the
contract and a source folder with one file per algorithm, then add an entry
to `languages.json` (`dir`, `srcDir`, `ext`, `requires`, `build`, `run` or
`batch`, `version`, and for the page `color` and `marker`). The orchestrator,
tests, benchmarks and site pick it up from there. **Another toolchain for
existing files** (like C (Clang) or Octave) is an entry with the same `dir` and
`sameSourceAs`; it is built, tested and timed separately, and the page shows the
original's source.

**Colors on the page.** The page has 8 series colors and more languages than
that, so a language is identified by color and marker shape together: a second
toolchain for the same files keeps the original's color with another marker
(C and C (Clang), C++ and C++ (Clang), MATLAB and Octave), and so do close
relatives (Java and C#; Julia next to MATLAB and Octave).

**A visualizer view:** add a drawing function to `RENDERERS` and an entry to
`MODES` in `site/js/viz.js`. The tones live in `site/js/sound.js`: each frame the
player hands it the values touched since the last frame, scaled to 0..1.

## Notes on the numbers

- **Operation counts** (comparisons, swaps, reads, writes, auxiliary-buffer
  accesses) are deterministic and language-independent, so they are measured
  once with the instrumented reference. A swap counts as two reads and two writes.
- **Timings** depend on the machine, compiler, flags and runtime (JIT warm-up,
  GC). `results/latest.json` records the CPU, OS and toolchain versions next to
  them, but no host name, user name or paths.
- MATLAB timings are explicit loops on doubles (exact for 32-bit integers), the
  same algorithm as everywhere else, not MATLAB's vectorised built-in `sort`.
  MATLAB optimises a function over its first calls, per call site, and compiles
  the faster version in the background. Without help, the first jobs of each
  session were measured several times slower than the ones after them, so the
  batch runner first runs every sort untimed through the same code path as a
  real job: 10 calls, a 1 s pause, then 3 more calls. Octave interprets every
  call the same way and skips it. The other languages get no such session
  warm-up; each of their cells is a fresh process with 1 warm-up run (Julia: one
  process per size, which compiles each sort on its first call, the warm-up run).
- Java, C# and JavaScript compile at run time too and run with their default
  runtime settings, so with 1 warm-up run the n = 100 timings partly measure the
  JIT's early tiers. Java uses the first JDK found: an installed Temurin JDK,
  else the one the VS Code Java extension bundles (JDK 25 for the current
  results). C# targets .NET 10 and needs the .NET 10 SDK to build.
- Octave has no JIT: on the same `.m` files it ran a median of about 4,500 times
  slower than C (most cells 1,700 to 8,000 times; MATLAB: about 3 times), so the
  time budget skips most of its n = 10,000 cells and many at n = 1,000.
- On a CPU with two kinds of cores (Intel performance and efficiency cores, ARM
  big.LITTLE), `bench` restricts itself, and so every runner it starts, to the
  performance cores; `--no-pin` turns this off, and the page's Machine card says
  which was used. Without it the OS may run a whole benchmark process on an
  efficiency core: on a cool machine, C merge sort at n = 10,000 took 0.49 ms on
  performance cores and 0.68 ms on efficiency cores, insertion sort 5.4 ms and
  13.6 ms. Over two quick runs each on this
  machine, cells that differed by more than 1.5x between runs went from 74 to 28
  (of about 525), the worst from 5.0x to 2.5x. Detection uses Windows' CPU set
  efficiency classes and, on Linux, `/sys` (the Linux path is untested).
- The same source can compile to quite different machine code. Cycle sort's inner
  loop counts the values smaller than the one it holds. GCC compiles that loop
  without a branch in C (`setl` + `add`) but with a conditional jump in C++, and on
  random input the jump is mispredicted about half the time. At n = 10,000 random,
  C took about 33 ms and C++ about 148 ms; on sorted or reversed input, where the
  jump is predictable, both took the same time (11 and 22 ms). Clang, built from
  the same files, took about 52 ms for both, so the gap is GCC's C++ code
  generation.
  Julia took about 13 ms: its compiler turns that counting loop into SIMD
  instructions that compare several values at once. Gaps like this are the
  compiler's, not a difference between the implementations, and the sources are
  not reshaped to steer it.
- After a few minutes of load on every core (the tests run in parallel), this
  machine kept its cores about 3x slower for a minute or more: after 150 s of
  such load, a C merge sort at n = 10,000 took 1.25-1.49 ms for about 80 s,
  then 0.48-0.57 ms again. It does not happen every time (the same test a few
  minutes later showed no slowdown), so it is checked rather than waited out. Before each language `bench` times a fixed Python
  loop and waits while it runs more than 25% slower than the best time seen on
  this machine (kept in `bench/speed-check.json`, up to 10 minutes). Two earlier
  `all` runs that started measuring right after the tests came out 2-3x slow for
  their first languages.
- Timings still move between runs. Compare languages within one run, and treat
  n = 100 timings of compiled languages as indicative only.
- Very short runs can measure as 0 ns when they are below a timer's resolution;
  the page shows those as "≈ 0".
- Integer-only inputs cannot reveal instability, so stability is documented in
  `algorithms.json`, not tested.
