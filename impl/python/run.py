"""Python runner for the sortlab contract.

usage: python run.py <algorithm-id> <input-file> <warmups> <repeats>
Each algorithm lives in sorts/<algorithm_id_with_underscores>.py and exposes
sort(a: list[int]) -> None, which sorts `a` in place.
"""
import importlib
import re
import sys
import time


def main() -> int:
    if len(sys.argv) != 5:
        print("usage: run.py <algorithm-id> <input-file> <warmups> <repeats>", file=sys.stderr)
        return 2
    algo_id, path = sys.argv[1], sys.argv[2]
    warmups, repeats = int(sys.argv[3]), int(sys.argv[4])

    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", algo_id):
        print(f"invalid algorithm id: {algo_id}", file=sys.stderr)
        return 2
    module_name = "sorts." + algo_id.replace("-", "_")
    try:
        module = importlib.import_module(module_name)
    except ModuleNotFoundError as exc:
        if exc.name != module_name:
            raise
        print(f"unknown algorithm: {algo_id}", file=sys.stderr)
        return 2

    with open(path, encoding="ascii") as f:
        data = [int(x) for x in f.read().split()]

    for _ in range(warmups):
        module.sort(list(data))

    times = []
    a = list(data)
    for _ in range(repeats):
        a = list(data)
        start = time.perf_counter_ns()
        module.sort(a)
        times.append(time.perf_counter_ns() - start)

    sys.stdout.write(" ".join(map(str, times)) + "\n")
    sys.stdout.write(" ".join(map(str, a)) + "\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
