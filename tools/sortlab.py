#!/usr/bin/env python3
"""sortlab: build, test, benchmark and publish the sorting-algorithms catalog.

Usage:
  python tools/sortlab.py build [--lang L ...]
  python tools/sortlab.py test  [--lang L ...] [--algo A ...]
  python tools/sortlab.py bench [--lang L ...] [--algo A ...] [--quick] [--sizes 100,1000] [--repeats 3]
  python tools/sortlab.py site
  python tools/sortlab.py all   [--quick]          (build + test + bench + site)

Every implementation follows the contract in README.md ("Runner contract").
Only the Python standard library is used.
"""
from __future__ import annotations

import argparse
import concurrent.futures as futures
import glob
import json
import os
import platform
import random
import re
import shutil
import statistics
import struct
import subprocess
import sys
import tempfile
import time
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RESULTS_FILE = ROOT / "results" / "latest.json"
INPUTS_DIR = ROOT / "bench" / "inputs"
SITE_DATA_FILE = ROOT / "site" / "data.js"
SPEED_FILE = ROOT / "bench" / "speed-check.json"  # git-ignored: this machine's best loop time

DISTRIBUTIONS = ["random", "sorted", "reversed", "nearly-sorted", "few-unique"]
FULL_SIZES = [100, 1000, 10000, 100000]
QUICK_SIZES = [100, 1000, 10000]


# --------------------------------------------------------------------------- catalog

def load_json(rel: str):
    return json.loads((ROOT / rel).read_text(encoding="utf-8"))


def all_algorithms() -> list[dict]:
    return load_json("algorithms.json")["algorithms"]


def all_languages() -> list[dict]:
    return load_json("languages.json")["languages"]


def stem(algo_id: str) -> str:
    return algo_id.replace("-", "_")


def source_path(lang: dict, algo_id: str) -> Path | None:
    if not lang.get("srcDir"):
        return None
    return ROOT / lang["dir"] / lang["srcDir"] / (stem(algo_id) + lang["ext"])


def is_implemented(lang: dict, algo_id: str) -> bool:
    if lang.get("internal"):
        # The instrumented reference has every algorithm except the built-in baseline.
        return not any(a["id"] == algo_id and a.get("baseline") for a in all_algorithms())
    path = source_path(lang, algo_id)
    return path is not None and path.exists()


def _natural(text: str) -> list:
    return [int(part) if part.isdigit() else part for part in re.split(r"(\d+)", text)]


def find_tool(lang: dict, name: str) -> str | None:
    """Full path of a tool: the language's `toolDirs` globs first (newest match
    first, so a JDK's `java` wins over an older one on PATH), then PATH."""
    for pattern in lang.get("toolDirs", []):
        for folder in sorted(glob.glob(os.path.expandvars(pattern)), key=_natural, reverse=True):
            hit = shutil.which(name, path=folder)
            if hit:
                return hit
    return shutil.which(name)


def missing_tools(lang: dict) -> list[str]:
    return [tool for tool in lang.get("requires", []) if find_tool(lang, tool) is None]


def select(items: list[dict], wanted: list[str] | None, kind: str) -> list[dict]:
    if not wanted:
        return items
    ids = {item["id"] for item in items}
    unknown = [w for w in wanted if w not in ids]
    if unknown:
        sys.exit(f"unknown {kind}: {', '.join(unknown)} (known: {', '.join(sorted(ids))})")
    return [item for item in items if item["id"] in wanted]


# --------------------------------------------------------------------------- processes

def expand_command(cmd: list[str], cwd: Path, lang: dict | None = None) -> list[str]:
    """Substitute $PYTHON, expand globs, make a relative executable absolute and
    look a bare one up with find_tool."""
    out: list[str] = []
    for arg in cmd:
        if arg == "$PYTHON":
            out.append(sys.executable)
        elif "*" in arg:
            matches = sorted(glob.glob(arg, root_dir=cwd))
            if not matches:
                raise RuntimeError(f"no files match {arg!r} in {cwd}")
            out.extend(m.replace(os.sep, "/") for m in matches)
        else:
            out.append(arg)
    exe = out[0]
    if ("/" in exe or "\\" in exe) and not os.path.isabs(exe):
        path = cwd / exe
        if os.name == "nt" and not path.exists():
            path = path.with_name(path.name + ".exe")
        out[0] = str(path)
    elif lang is not None and cmd[0] != "$PYTHON":
        out[0] = find_tool(lang, exe) or exe
    return out


class ImplError(Exception):
    pass


def run_process(cmd: list[str], cwd: Path, timeout: float | None) -> subprocess.CompletedProcess:
    """subprocess.run that, on timeout, also kills the process's children.

    Some runtimes start through a launcher (MATLAB's matlab.exe starts MATLAB.exe);
    killing only the launcher would leave the real process running.
    """
    proc = subprocess.Popen(cmd, cwd=cwd, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                            text=True)
    try:
        stdout, stderr = proc.communicate(timeout=timeout)
    except subprocess.TimeoutExpired:
        if os.name == "nt":
            subprocess.run(["taskkill", "/T", "/F", "/PID", str(proc.pid)], capture_output=True)
        proc.kill()
        proc.communicate()
        raise
    return subprocess.CompletedProcess(cmd, proc.returncode, stdout, stderr)


def parse_contract(stdout: str, repeats: int):
    """Parse a runner's stdout: (times_ns, output_values, extra_line_or_None)."""
    lines = stdout.split("\n")
    try:
        times = [int(x) for x in lines[0].split()]
        output = [int(x) for x in lines[1].split()] if len(lines) > 1 else []
    except ValueError as exc:
        raise ImplError(f"malformed output: {exc}") from exc
    if len(times) != repeats:
        raise ImplError(f"expected {repeats} timings, got {len(times)}")
    extra = lines[2].strip() if len(lines) > 2 and lines[2].strip() else None
    return times, output, extra


def run_impl(lang: dict, algo_id: str, input_path: Path, warmups: int, repeats: int,
             timeout: float | None = None):
    """Run one implementation under the runner contract.

    Returns (times_ns, output_values, extra_line_or_None).
    """
    cwd = ROOT / lang["dir"]
    cmd = expand_command(lang["run"], cwd, lang) + [algo_id, str(input_path), str(warmups), str(repeats)]
    try:
        proc = run_process(cmd, cwd, timeout)
    except subprocess.TimeoutExpired as exc:
        raise ImplError(f"timed out after {timeout:.0f}s") from exc
    if proc.returncode != 0:
        raise ImplError((proc.stderr.strip() or f"exit code {proc.returncode}").splitlines()[-1])
    return parse_contract(proc.stdout, repeats)


def run_batch(lang: dict, jobs: list[tuple], timeout: float) -> list:
    """Run many jobs in one process, for runtimes that are slow to start (MATLAB).

    The language's `batch` command gets `$JOBS`, the path of a tab-separated file
    with one job per line: algorithm-id, input file, warmups, repeats, output file.
    Each output file must hold what the runner would print to stdout, or a line
    starting with "error:". Single quotes in the path are doubled for MATLAB.
    """
    cwd = ROOT / lang["dir"]
    with tempfile.TemporaryDirectory(prefix="sortlab-batch-") as tmp:
        outs = [Path(tmp) / f"out{k}.txt" for k in range(len(jobs))]
        jobs_file = Path(tmp) / "jobs.txt"
        jobs_file.write_text("".join(
            "\t".join([algo_id, str(path), str(warmups), str(repeats), str(out)]) + "\n"
            for (algo_id, path, warmups, repeats), out in zip(jobs, outs)), encoding="utf-8")
        literal = str(jobs_file).replace("'", "''")
        cmd = [arg.replace("$JOBS", literal) for arg in expand_command(lang["batch"], cwd, lang)]
        try:
            proc = run_process(cmd, cwd, timeout)
            crash = None
            if proc.returncode != 0:
                crash = (proc.stderr.strip() or proc.stdout.strip()
                         or f"exit code {proc.returncode}").splitlines()[-1]
        except subprocess.TimeoutExpired:
            crash = f"batch timed out after {timeout:.0f}s"
        results: list = []
        for (_, _, _, repeats), out in zip(jobs, outs):
            if not out.exists():
                results.append(ImplError(f"no result ({crash or 'job skipped by the runner'})"))
                continue
            text = out.read_text(encoding="utf-8", errors="replace")
            try:
                if text.startswith("error:"):
                    raise ImplError(text[len("error:"):].strip().splitlines()[0])
                results.append(parse_contract(text, repeats))
            except ImplError as exc:
                results.append(exc)
        return results


def run_jobs(lang: dict, jobs: list[tuple], job_timeout: float, batch_timeout: float) -> list:
    """Run (algo_id, input_path, warmups, repeats) jobs, one result or ImplError each.

    Languages with a `batch` command get all jobs in one process; the others
    start their runner once per job.
    """
    if not jobs:
        return []
    if lang.get("batch"):
        return run_batch(lang, jobs, batch_timeout)
    results: list = []
    for job in jobs:
        try:
            results.append(run_impl(lang, *job, timeout=job_timeout))
        except ImplError as exc:
            results.append(exc)
    return results


def write_values(path: Path, values: list[int]) -> None:
    path.write_text(" ".join(map(str, values)) + "\n", encoding="ascii")


def build_language(lang: dict) -> bool:
    if not lang.get("build"):
        return True
    cwd = ROOT / lang["dir"]
    (cwd / "build").mkdir(exist_ok=True)
    cmd = expand_command(lang["build"], cwd, lang)
    proc = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True)
    if proc.returncode != 0:
        print(f"  {lang['id']}: BUILD FAILED\n{proc.stderr or proc.stdout}")
        return False
    # Compilers warn on stderr; MSBuild (dotnet) writes "file(line,col): warning CS0168: ..." to stdout.
    # MSBuild repeats each warning in its summary, hence dict.fromkeys.
    warnings = proc.stderr.strip() or "\n".join(dict.fromkeys(
        line.strip() for line in proc.stdout.splitlines() if re.search(r": warning [A-Z]+\d+", line)))
    if warnings:
        print(f"  {lang['id']}: build warnings:\n{warnings}")
    return True


def usable_languages(selected: list[dict], *, build: bool) -> list[dict]:
    usable = []
    for lang in selected:
        missing = missing_tools(lang)
        if missing:
            print(f"  {lang['id']}: skipped, toolchain not found ({', '.join(missing)})")
            continue
        if build and not build_language(lang):
            continue
        usable.append(lang)
    return usable


# --------------------------------------------------------------------------- build / test

def cmd_build(args) -> int:
    langs = select(all_languages(), args.lang, "language")
    print("build:")
    ok = True
    for lang in langs:
        missing = missing_tools(lang)
        if missing:
            print(f"  {lang['id']}: skipped, toolchain not found ({', '.join(missing)})")
            continue
        if build_language(lang):
            print(f"  {lang['id']}: ok" + ("" if lang.get("build") else " (nothing to build)"))
        else:
            ok = False
    return 0 if ok else 1


def load_test_cases() -> list[dict]:
    spec = load_json("tests/cases.json")
    cases = [dict(c) for c in spec["cases"]]
    for gen in spec.get("generated", []):
        rng = random.Random(gen["seed"])
        values = [rng.randint(gen["min"], gen["max"]) for _ in range(gen["n"])]
        cases.append({"name": gen["name"], "input": values, "skip": gen.get("skip", [])})
    return cases


def cmd_test(args) -> int:
    algos = select(all_algorithms(), args.algo, "algorithm")
    print("test: building")
    langs = usable_languages(select(all_languages(), args.lang, "language"), build=True)
    cases = load_test_cases()
    failures = 0
    with tempfile.TemporaryDirectory(prefix="sortlab-") as tmp:
        for case in cases:
            case["path"] = Path(tmp) / f"{case['name']}.txt"
            write_values(case["path"], case["input"])

        def verdict(case, result):
            if isinstance(result, ImplError):
                return f"{case['name']}: {result}"
            if result[1] != sorted(case["input"]):
                return f"{case['name']}: wrong output"
            return None

        rows = []  # (lang, algo, cases, function returning one result per case)
        with futures.ThreadPoolExecutor(max_workers=os.cpu_count() or 4) as pool:
            for lang in langs:
                planned = [(algo, [c for c in cases if algo["id"] not in c.get("skip", [])])
                           for algo in algos if is_implemented(lang, algo["id"])]
                if lang.get("batch") and lang.get("parallelTests"):
                    # Cheap to start but slow to run: one batch per algorithm, in parallel.
                    for algo, applicable in planned:
                        batch = pool.submit(run_jobs, lang,
                                            [(algo["id"], c["path"], 0, 1) for c in applicable],
                                            60, 900)
                        rows.append((lang, algo, applicable, lambda b=batch: b.result()))
                elif lang.get("batch"):
                    jobs = [(algo["id"], c["path"], 0, 1) for algo, applicable in planned
                            for c in applicable]
                    batch = pool.submit(run_jobs, lang, jobs, 60, 600)
                    start = 0
                    for algo, applicable in planned:
                        end = start + len(applicable)
                        rows.append((lang, algo, applicable,
                                     lambda b=batch, s=start, e=end: b.result()[s:e]))
                        start = end
                else:
                    for algo, applicable in planned:
                        pending = [pool.submit(run_jobs, lang, [(algo["id"], c["path"], 0, 1)], 60, 0)
                                   for c in applicable]
                        rows.append((lang, algo, applicable,
                                     lambda p=pending: [f.result()[0] for f in p]))
            print(f"test: {len(cases)} cases")
            current = None
            for lang, algo, applicable, results in rows:
                if lang is not current:
                    current = lang
                    print(f"  {lang['name']}", flush=True)
                errors = [e for e in (verdict(c, r) for c, r in zip(applicable, results())) if e]
                if errors:
                    failures += 1
                    print(f"    FAIL {algo['id']}")
                    for err in errors[:5]:
                        print(f"         {err}")
                else:
                    print(f"    ok   {algo['id']} ({len(applicable)} cases)")
    print("test: " + ("all passed" if failures == 0 else f"{failures} implementation(s) failed"))
    return 0 if failures == 0 else 1


# --------------------------------------------------------------------------- bench

def generate_input(dist: str, n: int, seed: int) -> list[int]:
    """Deterministic benchmark input; every language gets the same file."""
    rng = random.Random(f"{seed}-{dist}-{n}")
    if dist == "few-unique":
        step = max(1, n // 10)
        return [rng.randrange(10) * step for _ in range(n)]
    values = [rng.randrange(n) for _ in range(n)]
    if dist == "random":
        return values
    values.sort()
    if dist == "sorted":
        return values
    if dist == "reversed":
        return values[::-1]
    if dist == "nearly-sorted":  # ~2% of positions swapped with a close neighbour
        for _ in range(max(1, n // 50)):
            i = rng.randrange(n)
            j = min(n - 1, i + rng.randint(1, 8))
            values[i], values[j] = values[j], values[i]
        return values
    raise ValueError(f"unknown distribution {dist}")


def growth_exponent(algo: dict) -> float:
    if "benchGrowth" in algo:
        return float(algo["benchGrowth"])
    return 2.0 if "n^2" in algo["time"]["average"] else 1.15


def cpu_name() -> str:
    try:
        if sys.platform == "win32":
            import winreg
            key = r"HARDWARE\DESCRIPTION\System\CentralProcessor\0"
            with winreg.OpenKey(winreg.HKEY_LOCAL_MACHINE, key) as k:
                return str(winreg.QueryValueEx(k, "ProcessorNameString")[0]).strip()
        if sys.platform == "darwin":
            return subprocess.run(["sysctl", "-n", "machdep.cpu.brand_string"],
                                  capture_output=True, text=True).stdout.strip()
        for line in Path("/proc/cpuinfo").read_text().splitlines():
            if line.startswith("model name"):
                return line.split(":", 1)[1].strip()
    except Exception:  # best effort only
        pass
    return platform.processor() or "unknown"


def _fastest(classes: dict[int, int]) -> list[int] | None:
    """CPUs with the highest class, or None when there is only one class."""
    if len(set(classes.values())) < 2:
        return None
    top = max(classes.values())
    return sorted(cpu for cpu, c in classes.items() if c == top)


def _windows_performance_cpus() -> list[int] | None:
    import ctypes
    from ctypes import wintypes
    k32 = ctypes.WinDLL("kernel32", use_last_error=True)
    k32.GetCurrentProcess.restype = wintypes.HANDLE
    query = k32.GetSystemCpuSetInformation
    query.argtypes = [ctypes.c_void_p, wintypes.ULONG, ctypes.POINTER(wintypes.ULONG),
                      wintypes.HANDLE, wintypes.ULONG]
    query.restype = wintypes.BOOL
    size = wintypes.ULONG(0)
    query(None, 0, ctypes.byref(size), k32.GetCurrentProcess(), 0)
    buf = ctypes.create_string_buffer(size.value)
    if not query(buf, size, ctypes.byref(size), k32.GetCurrentProcess(), 0):
        return None
    raw, offset, classes = buf.raw[:size.value], 0, {}
    while offset + 19 <= len(raw):
        # SYSTEM_CPU_SET_INFORMATION: Size, Type, Id, Group, LogicalProcessorIndex,
        # CoreIndex, LastLevelCacheIndex, NumaNodeIndex, EfficiencyClass, ...
        entry_size, entry_type = struct.unpack_from("<II", raw, offset)
        if entry_size == 0:
            break
        if entry_type == 0:
            group, cpu, _, _, _, efficiency = struct.unpack_from("<HBBBBB", raw, offset + 12)
            if group != 0:
                return None  # more than 64 logical CPUs: affinity masks would need groups
            classes[cpu] = efficiency  # higher = faster core
        offset += entry_size
    return _fastest(classes)


def _linux_performance_cpus() -> list[int] | None:
    def cpu_list(text: str) -> list[int]:
        cpus = []
        for part in text.strip().split(","):
            lo, _, hi = part.partition("-")
            cpus.extend(range(int(lo), int(hi or lo) + 1))
        return cpus

    intel = Path("/sys/devices/cpu_core/cpus")  # Intel hybrid CPUs: the performance cores
    if intel.exists():
        return cpu_list(intel.read_text())
    capacity = {int(p.parent.name[3:]): int(p.read_text())  # ARM big.LITTLE
                for p in Path("/sys/devices/system/cpu").glob("cpu[0-9]*/cpu_capacity")}
    return _fastest(capacity)


def performance_cpus() -> list[int] | None:
    """Logical CPUs of the fastest core type, on CPUs that mix core types (Intel
    performance and efficiency cores, ARM big.LITTLE). None when every core is
    alike or the platform cannot tell."""
    try:
        if sys.platform == "win32":
            return _windows_performance_cpus()
        if sys.platform.startswith("linux"):
            return _linux_performance_cpus()
    except Exception:  # best effort only
        pass
    return None


def pin_to_performance_cores(enabled: bool) -> str:
    """Restrict this process to the performance cores, if the CPU has two kinds.

    Every runner it starts inherits the restriction. Otherwise the OS may put a
    whole benchmark process on an efficiency core: measured here, the same MATLAB
    merge sort ran 0.5-0.7 ms on performance cores and 2.0-2.4 ms on efficiency
    cores. Returns how the benchmark processes were placed, for the results.
    """
    total = os.cpu_count()
    if not enabled:
        return f"all {total} logical CPUs (pinning turned off with --no-pin)"
    cpus = performance_cpus()
    if not cpus or len(cpus) >= (total or 0):
        return f"all {total} logical CPUs (no mixed core types detected)"
    try:
        if sys.platform == "win32":
            import ctypes
            from ctypes import wintypes
            k32 = ctypes.WinDLL("kernel32", use_last_error=True)
            k32.GetCurrentProcess.restype = wintypes.HANDLE
            k32.SetProcessAffinityMask.argtypes = [wintypes.HANDLE, ctypes.c_size_t]
            if not k32.SetProcessAffinityMask(k32.GetCurrentProcess(), sum(1 << c for c in cpus)):
                raise OSError(ctypes.get_last_error(), "SetProcessAffinityMask failed")
        else:
            os.sched_setaffinity(0, cpus)
    except Exception as exc:
        return f"all {total} logical CPUs (pinning failed: {exc})"
    return f"performance cores only: {len(cpus)} of {total} logical CPUs"


def speed_check_seconds() -> float:
    """Best of 5 runs of a fixed pure-Python loop: how fast this core is right now."""
    best = float("inf")
    for _ in range(5):
        start = time.perf_counter()
        x = 0
        for i in range(200_000):
            x += i * i
        best = min(best, time.perf_counter() - start)
    return best


def wait_for_full_speed(limit: float = 600.0) -> float | None:
    """Wait while the CPU runs clearly slower than it can; return the slowdown
    factor if it gave up waiting, else None.

    After a few minutes of load on every core (the tests), this machine kept its
    cores about 3x slower for a minute or more: a C merge sort at n = 10,000 took
    1.25-1.49 ms instead of 0.48-0.57 ms. Before each language, a fixed loop is
    compared with the fastest time seen on this machine (kept in SPEED_FILE), and
    the benchmark waits while it is more than 25% slower, for at most `limit` s.
    """
    key = f"{platform.python_implementation()} {platform.python_version()}"
    best = None
    try:
        saved = json.loads(SPEED_FILE.read_text(encoding="utf-8"))
        if saved.get("python") == key:
            best = saved["seconds"]
    except (OSError, ValueError, KeyError):
        pass
    started = time.monotonic()
    waited = False
    while True:
        now = speed_check_seconds()
        if best is None or now < best:
            best = now
            SPEED_FILE.parent.mkdir(parents=True, exist_ok=True)
            SPEED_FILE.write_text(json.dumps({"python": key, "seconds": best}) + "\n", encoding="utf-8")
        if now <= best * 1.25:
            break
        if time.monotonic() - started > limit:
            print(f"    still {now / best:.1f}x slower than usual after {limit:.0f}s; measuring anyway",
                  flush=True)
            return now / best
        if not waited:
            print(f"    CPU {now / best:.1f}x slower than usual (heat or power limit); waiting",
                  flush=True)
            waited = True
        time.sleep(5)
    if waited:
        print(f"    back to full speed after {time.monotonic() - started:.0f}s", flush=True)
    return None


def machine_info() -> dict:
    # Deliberately no hostname, user name or paths.
    return {
        "os": f"{platform.system()} {platform.release()}",
        "arch": platform.machine(),
        "cpu": cpu_name(),
        "logicalCores": os.cpu_count(),
    }


def toolchain_info(lang: dict) -> dict:
    info = {"version": "unknown", "flags": ""}
    try:
        cwd = ROOT / lang["dir"]
        proc = run_process(expand_command(lang["version"], cwd, lang), cwd, timeout=180)
        text = (proc.stdout or proc.stderr).strip()
        info["version"] = text.splitlines()[0] if text else "unknown"
    except Exception:
        pass
    if lang.get("build"):
        info["flags"] = " ".join(a for a in lang["build"]
                                 if a.startswith(("-O", "-std", "-march", "--release")))
    return info


def load_results() -> dict:
    if RESULTS_FILE.exists():
        return json.loads(RESULTS_FILE.read_text(encoding="utf-8"))
    return {"timings": [], "counts": [], "skipped": [], "toolchains": {}}


def cmd_bench(args) -> int:
    sizes = args.sizes or (QUICK_SIZES if args.quick else FULL_SIZES)
    dists = args.dist or DISTRIBUTIONS
    budget = args.budget if args.budget is not None else (1.0 if args.quick else 5.0)
    algos = select(all_algorithms(), args.algo, "algorithm")
    print("bench: building")
    langs = usable_languages(select(all_languages(), args.lang, "language"), build=True)
    timed = [l for l in langs if not l.get("internal")]
    reference = next((l for l in langs if l.get("internal")), None)

    INPUTS_DIR.mkdir(parents=True, exist_ok=True)
    inputs: dict[tuple[str, int], tuple[Path, list[int]]] = {}
    for dist in dists:
        for n in sizes:
            values = generate_input(dist, n, args.seed)
            path = INPUTS_DIR / f"{dist}-{n}.txt"
            write_values(path, values)
            inputs[(dist, n)] = (path, sorted(values))

    results = load_results()
    run_keys = {(l["id"], a["id"], d, n) for l in timed for a in algos for d in dists for n in sizes}
    count_keys = {(a["id"], d, n) for a in algos for d in dists for n in sizes} if reference else set()
    results["timings"] = [t for t in results["timings"]
                          if (t["lang"], t["algo"], t["dist"], t["n"]) not in run_keys]
    results["skipped"] = [s for s in results["skipped"]
                          if (s["lang"], s["algo"], s["dist"], s["n"]) not in run_keys]
    results["counts"] = [c for c in results["counts"]
                         if (c["algo"], c["dist"], c["n"]) not in count_keys]

    def skip(lang_id, algo_id, dist, n, reason):
        results["skipped"].append({"lang": lang_id, "algo": algo_id, "dist": dist, "n": n,
                                   "reason": reason})

    placement = pin_to_performance_cores(not args.no_pin)
    print(f"bench: running on {placement}")
    started = time.monotonic()
    failures = 0
    slow: list[str] = []
    runs_per_cell = args.warmups + args.repeats
    for lang in timed:
        if wait_for_full_speed() is not None:
            slow.append(lang["id"])
        results["toolchains"][lang["id"]] = toolchain_info(lang)
        print(f"  {lang['name']}  ({results['toolchains'][lang['id']]['version']})", flush=True)
        # One round per size, smallest first: a size is skipped when the previous
        # measurement predicts it would exceed the budget. Batch languages run each
        # round as one process; the others start their runner once per cell.
        cells = [(algo, dist) for algo in algos if is_implemented(lang, algo["id"])
                 for dist in dists]
        last: dict[tuple[str, str], tuple[int, float]] = {}
        lines: dict[tuple[str, str], list[str]] = {(a["id"], d): [] for a, d in cells}
        broken: set[tuple[str, str]] = set()
        for n in sizes:
            todo = []
            for algo, dist in cells:
                key = (algo["id"], dist)
                if key in broken:
                    continue
                if algo.get("maxN") and n > algo["maxN"]:
                    skip(lang["id"], algo["id"], dist, n, f"n > maxN ({algo['maxN']})")
                    lines[key].append(f"{n}: maxN")
                    continue
                if key in last:
                    prev_n, prev_s = last[key]
                    predicted = prev_s * (n / prev_n) ** growth_exponent(algo)
                    if predicted > budget:
                        skip(lang["id"], algo["id"], dist, n,
                             f"predicted {predicted:.1f}s > budget {budget:g}s")
                        lines[key].append(f"{n}: skipped")
                        continue
                todo.append((algo, dist))
            jobs = [(algo["id"], inputs[(dist, n)][0], args.warmups, args.repeats)
                    for algo, dist in todo]
            outcomes = run_jobs(lang, jobs, job_timeout=max(120.0, 20 * budget),
                                batch_timeout=300 + 3 * budget * runs_per_cell * len(jobs))
            for (algo, dist), res in zip(todo, outcomes):
                key = (algo["id"], dist)
                if isinstance(res, ImplError):
                    failures += 1
                    skip(lang["id"], algo["id"], dist, n, f"error: {res}")
                    lines[key].append(f"{n}: ERROR")
                    broken.add(key)
                    continue
                times, output, _ = res
                if output != inputs[(dist, n)][1]:
                    failures += 1
                    skip(lang["id"], algo["id"], dist, n, "error: wrong output")
                    lines[key].append(f"{n}: WRONG")
                    broken.add(key)
                    continue
                median = int(statistics.median(times))
                results["timings"].append({"lang": lang["id"], "algo": algo["id"],
                                           "dist": dist, "n": n, "medianNs": median,
                                           "ns": times})
                last[key] = (n, median / 1e9)
                lines[key].append(f"{n}: {median / 1e6:.3f}ms")
        for algo, dist in cells:
            print(f"    {algo['id']:<18} {dist:<14} " + "  ".join(lines[(algo["id"], dist)]))

    if reference:
        print("  operation counts (instrumented reference)")
        for algo in algos:
            if not is_implemented(reference, algo["id"]):
                continue
            for dist in dists:
                for n in sizes:
                    if algo.get("maxN") and n > algo["maxN"]:
                        continue
                    path, expected = inputs[(dist, n)]
                    try:
                        _, output, extra = run_impl(reference, algo["id"], path, 0, 1, timeout=600)
                    except ImplError as exc:
                        failures += 1
                        print(f"    {algo['id']} {dist} n={n}: ERROR {exc}")
                        continue
                    if output != expected or not extra:
                        failures += 1
                        print(f"    {algo['id']} {dist} n={n}: wrong output")
                        continue
                    results["counts"].append({"algo": algo["id"], "dist": dist, "n": n,
                                              "counts": json.loads(extra)})
            print(f"    {algo['id']}")

    results.update({
        "generated": datetime.now(timezone.utc).replace(microsecond=0).isoformat(),
        "machine": {**machine_info(), "benchmarkCores": placement},
        "config": {"sizes": sizes, "distributions": dists, "warmups": args.warmups,
                   "repeats": args.repeats, "seed": args.seed, "budgetSeconds": budget},
    })
    for key in ("timings", "counts", "skipped"):
        results[key].sort(key=lambda r: (r.get("lang", ""), r["algo"], r["dist"], r["n"]))
    RESULTS_FILE.parent.mkdir(parents=True, exist_ok=True)
    RESULTS_FILE.write_text(json.dumps(results, indent=1) + "\n", encoding="utf-8")
    zeros = sum(1 for t in results["timings"]
                if (t["lang"], t["algo"], t["dist"], t["n"]) in run_keys and t["medianNs"] <= 0)
    if zeros:
        print(f"bench: note: {zeros} cell(s) measured 0 ns, below that language's timer resolution")
    print(f"bench: wrote {RESULTS_FILE.relative_to(ROOT).as_posix()} "
          f"in {time.monotonic() - started:.0f}s" + (f", {failures} failure(s)" if failures else ""))
    if slow:
        print(f"bench: measured on a slowed-down CPU: {', '.join(slow)}; once it is cool, rerun "
              f"them with: bench{' --quick' if args.quick else ''} --lang {' '.join(slow)}"
              + (f" --algo {' '.join(args.algo)}" if args.algo else ""))
    return 0 if failures == 0 else 1


# --------------------------------------------------------------------------- site

def cmd_site(args) -> int:
    catalog = load_json("algorithms.json")
    langs = [l for l in all_languages() if not l.get("internal")]
    sources: dict[str, dict[str, dict]] = {}
    for lang in langs:
        if lang.get("sameSourceAs"):
            continue  # the page shows the other entry's files
        for algo in catalog["algorithms"]:
            path = source_path(lang, algo["id"])
            if path and path.exists():
                sources.setdefault(lang["id"], {})[algo["id"]] = {
                    "path": path.relative_to(ROOT).as_posix(),
                    "code": path.read_text(encoding="utf-8").replace("\r\n", "\n"),
                }
    data = {
        "generated": datetime.now(timezone.utc).replace(microsecond=0).isoformat(),
        "families": catalog["families"],
        "algorithms": catalog["algorithms"],
        "languages": [{"id": l["id"], "name": l["name"], "ext": l["ext"], "dir": l["dir"],
                       "color": l["color"], "marker": l["marker"],
                       "sameSourceAs": l.get("sameSourceAs")} for l in langs],
        "distributions": DISTRIBUTIONS,
        "sources": sources,
        "results": load_results() if RESULTS_FILE.exists() else None,
    }
    SITE_DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
    SITE_DATA_FILE.write_text(
        "// Generated by tools/sortlab.py site. Do not edit by hand.\n"
        "window.SORTLAB_DATA = " + json.dumps(data, ensure_ascii=False, separators=(",", ":"))
        + ";\n", encoding="utf-8")
    impl_count = sum(len(v) for v in sources.values())
    print(f"site: wrote {SITE_DATA_FILE.relative_to(ROOT).as_posix()} "
          f"({len(catalog['algorithms'])} algorithms, {len(langs)} languages, "
          f"{impl_count} implementations)")
    return 0


def cmd_all(args) -> int:
    for step in (cmd_test, cmd_bench, cmd_site):
        code = step(args)
        if code != 0:
            return code
    return 0


# --------------------------------------------------------------------------- entry point

def main(argv=None) -> int:
    parser = argparse.ArgumentParser(prog="sortlab", description=__doc__.split("\n")[0])
    sub = parser.add_subparsers(dest="command", required=True)

    def common(p, algo=True):
        p.add_argument("--lang", nargs="+", metavar="ID", help="only these languages")
        if algo:
            p.add_argument("--algo", nargs="+", metavar="ID", help="only these algorithms")

    def bench_options(p):
        p.add_argument("--quick", action="store_true",
                       help=f"sizes {QUICK_SIZES} and a 1s budget instead of {FULL_SIZES} and 5s")
        p.add_argument("--sizes", type=lambda s: [int(x) for x in s.split(",")],
                       help="comma-separated input sizes, e.g. 100,1000")
        p.add_argument("--dist", nargs="+", choices=DISTRIBUTIONS, help="only these distributions")
        p.add_argument("--repeats", type=int, default=3, help="timed runs per cell (median is kept)")
        p.add_argument("--warmups", type=int, default=1, help="untimed runs before timing")
        p.add_argument("--budget", type=float,
                       help="skip a size when its predicted single-run time exceeds this many seconds")
        p.add_argument("--seed", type=int, default=42, help="input generator seed")
        p.add_argument("--no-pin", action="store_true",
                       help="do not restrict benchmark processes to the performance cores")

    common(sub.add_parser("build", help="compile the languages that need it"), algo=False)
    common(sub.add_parser("test", help="run tests/cases.json against every implementation"))
    bench = sub.add_parser("bench", help="time every implementation, write results/latest.json")
    common(bench)
    bench_options(bench)
    sub.add_parser("site", help="generate site/data.js from the catalogs, sources and results")
    everything = sub.add_parser("all", help="test, bench and site in one go")
    common(everything)
    bench_options(everything)

    args = parser.parse_args(argv)
    handlers = {"build": cmd_build, "test": cmd_test, "bench": cmd_bench, "site": cmd_site,
                "all": cmd_all}
    return handlers[args.command](args)


if __name__ == "__main__":
    sys.exit(main())
