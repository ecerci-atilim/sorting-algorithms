/*
 * Instrumented reference implementations.
 *
 * Every algorithm follows the pinned variant in algorithms.json, but reads and
 * writes the array through a Tracer so that operations can be counted and,
 * optionally, recorded as an event trace for the visualizer.
 *
 * Classic script (works from file://) and a CommonJS module (used by
 * tools/reference_runner.js, which runs these under the shared tests).
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.SortLabTrace = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // Event opcodes. Each recorded event is three int32 slots: op, x, y.
  const OP = {
    READ: 0, // x = index
    WRITE: 1, // x = index, y = value
    SWAP: 2, // x, y = indices
    CMP: 3, // x, y = indices being compared (-1 = a value held in a variable)
    AUX_READ: 4, // x = index in an auxiliary buffer
    AUX_WRITE: 5, // x = index in an auxiliary buffer
  };

  class TraceLimitError extends Error {}

  class Tracer {
    constructor(input, record, maxEvents) {
      this.a = Array.from(input);
      this.n = this.a.length;
      this.record = record;
      this.maxEvents = maxEvents;
      this.len = 0; // events recorded
      this.buf = record ? new Int32Array(3 * 4096) : null;
      this.counts = { comparisons: 0, swaps: 0, reads: 0, writes: 0, auxReads: 0, auxWrites: 0 };
    }

    emit(op, x, y) {
      if (!this.record) return;
      if (this.len >= this.maxEvents) throw new TraceLimitError(`trace longer than ${this.maxEvents} events`);
      if (3 * this.len + 3 > this.buf.length) {
        const bigger = new Int32Array(Math.min(this.buf.length * 2, 3 * this.maxEvents + 3));
        bigger.set(this.buf);
        this.buf = bigger;
      }
      const k = 3 * this.len++;
      this.buf[k] = op;
      this.buf[k + 1] = x;
      this.buf[k + 2] = y;
    }

    get(i) {
      this.counts.reads++;
      this.emit(OP.READ, i, 0);
      return this.a[i];
    }

    set(i, v) {
      this.counts.writes++;
      this.emit(OP.WRITE, i, v);
      this.a[i] = v;
    }

    swap(i, j) {
      this.counts.swaps++;
      this.counts.reads += 2;
      this.counts.writes += 2;
      this.emit(OP.SWAP, i, j);
      const t = this.a[i];
      this.a[i] = this.a[j];
      this.a[j] = t;
    }

    // Compares two values already read; i and j say where they came from (for highlighting).
    cmp(x, y, i = -1, j = -1) {
      this.counts.comparisons++;
      this.emit(OP.CMP, i, j);
      return x < y ? -1 : x > y ? 1 : 0;
    }

    // An auxiliary buffer of `size` zeros whose accesses are counted separately.
    aux(size) {
      const tracer = this;
      const data = new Array(size).fill(0);
      return {
        get(k) {
          tracer.counts.auxReads++;
          tracer.emit(OP.AUX_READ, k, 0);
          return data[k];
        },
        set(k, v) {
          tracer.counts.auxWrites++;
          tracer.emit(OP.AUX_WRITE, k, 0);
          data[k] = v;
        },
      };
    }

    // `size` growable lists (pigeonhole sort's holes). An append counts as one
    // auxiliary write and reading an item as one auxiliary read; k is the list.
    lists(size) {
      const tracer = this;
      const data = Array.from({ length: size }, () => []);
      return {
        push(k, v) {
          tracer.counts.auxWrites++;
          tracer.emit(OP.AUX_WRITE, k, 0);
          data[k].push(v);
        },
        length(k) {
          return data[k].length;
        },
        get(k, i) {
          tracer.counts.auxReads++;
          tracer.emit(OP.AUX_READ, k, 0);
          return data[k][i];
        },
      };
    }
  }

  // Reads every element once and returns [min, max] (two comparisons per element).
  function minMax(A) {
    let lo = A.get(0);
    let hi = lo;
    for (let i = 1; i < A.n; i++) {
      const x = A.get(i);
      if (A.cmp(x, lo, i, -1) < 0) lo = x;
      if (A.cmp(x, hi, i, -1) > 0) hi = x;
    }
    return [lo, hi];
  }

  const ALGORITHMS = {
    "bubble-sort"(A) {
      const n = A.n;
      for (let p = 0; p < n - 1; p++) {
        let swapped = false;
        for (let j = 0; j < n - 1 - p; j++) {
          if (A.cmp(A.get(j), A.get(j + 1), j, j + 1) > 0) {
            A.swap(j, j + 1);
            swapped = true;
          }
        }
        if (!swapped) break;
      }
    },

    "cocktail-shaker-sort"(A) {
      let lo = 0;
      let hi = A.n - 1;
      while (lo < hi) {
        let swapped = false;
        for (let j = lo; j < hi; j++) {
          if (A.cmp(A.get(j), A.get(j + 1), j, j + 1) > 0) {
            A.swap(j, j + 1);
            swapped = true;
          }
        }
        hi--;
        if (!swapped) break;
        swapped = false;
        for (let j = hi - 1; j >= lo; j--) {
          if (A.cmp(A.get(j), A.get(j + 1), j, j + 1) > 0) {
            A.swap(j, j + 1);
            swapped = true;
          }
        }
        lo++;
        if (!swapped) break;
      }
    },

    "gnome-sort"(A) {
      let i = 0;
      while (i < A.n) {
        if (i === 0 || A.cmp(A.get(i - 1), A.get(i), i - 1, i) <= 0) {
          i++;
        } else {
          A.swap(i - 1, i);
          i--;
        }
      }
    },

    "odd-even-sort"(A) {
      const n = A.n;
      let swapped = true;
      while (swapped) {
        swapped = false;
        for (let start = 1; start >= 0; start--) {
          // Odd phase (pairs starting at 1, 3, ...), then even phase (0, 2, ...).
          for (let i = start; i + 1 < n; i += 2) {
            if (A.cmp(A.get(i), A.get(i + 1), i, i + 1) > 0) {
              A.swap(i, i + 1);
              swapped = true;
            }
          }
        }
      }
    },

    "selection-sort"(A) {
      const n = A.n;
      for (let i = 0; i < n - 1; i++) {
        let m = i;
        let min = A.get(i);
        for (let j = i + 1; j < n; j++) {
          const x = A.get(j);
          if (A.cmp(x, min, j, m) < 0) {
            m = j;
            min = x;
          }
        }
        if (m !== i) A.swap(i, m);
      }
    },

    "pancake-sort"(A) {
      const flip = (k) => {
        for (let i = 0, j = k; i < j; i++, j--) A.swap(i, j);
      };
      for (let size = A.n; size > 1; size--) {
        let m = 0;
        let max = A.get(0);
        for (let i = 1; i < size; i++) {
          const x = A.get(i);
          if (A.cmp(x, max, i, m) > 0) {
            m = i;
            max = x;
          }
        }
        if (m !== size - 1) {
          if (m !== 0) flip(m);
          flip(size - 1);
        }
      }
    },

    "cycle-sort"(A) {
      const n = A.n;
      for (let start = 0; start < n - 1; start++) {
        let item = A.get(start);
        // Final position of item: start plus the number of smaller values after start.
        const place = () => {
          let pos = start;
          for (let i = start + 1; i < n; i++) if (A.cmp(A.get(i), item, i, -1) < 0) pos++;
          return pos;
        };
        let pos = place();
        if (pos === start) continue;
        while (A.cmp(item, A.get(pos), -1, pos) === 0) pos++;
        let held = A.get(pos);
        A.set(pos, item);
        item = held;
        while (pos !== start) {
          pos = place();
          while (A.cmp(item, A.get(pos), -1, pos) === 0) pos++;
          held = A.get(pos);
          A.set(pos, item);
          item = held;
        }
      }
    },

    "insertion-sort"(A) {
      for (let i = 1; i < A.n; i++) {
        const key = A.get(i);
        let j = i;
        while (j > 0) {
          const x = A.get(j - 1);
          if (A.cmp(x, key, j - 1, -1) <= 0) break;
          A.set(j, x);
          j--;
        }
        A.set(j, key);
      }
    },

    "binary-insertion-sort"(A) {
      for (let i = 1; i < A.n; i++) {
        const key = A.get(i);
        // First position in a[0..i) whose value is greater than key.
        let lo = 0;
        let hi = i;
        while (lo < hi) {
          const mid = lo + ((hi - lo) >> 1);
          if (A.cmp(key, A.get(mid), -1, mid) < 0) hi = mid;
          else lo = mid + 1;
        }
        for (let j = i; j > lo; j--) A.set(j, A.get(j - 1));
        A.set(lo, key);
      }
    },

    "shell-sort"(A) {
      const n = A.n;
      let h = 1;
      while (h < Math.floor(n / 3)) h = 3 * h + 1;
      for (; h >= 1; h = Math.floor(h / 3)) {
        for (let i = h; i < n; i++) {
          const key = A.get(i);
          let j = i;
          while (j >= h) {
            const x = A.get(j - h);
            if (A.cmp(x, key, j - h, -1) <= 0) break;
            A.set(j, x);
            j -= h;
          }
          A.set(j, key);
        }
      }
    },

    "comb-sort"(A) {
      const n = A.n;
      let gap = n;
      let swapped = true;
      while (gap > 1 || swapped) {
        gap = Math.max(1, Math.floor((gap * 10) / 13));
        swapped = false;
        for (let i = 0; i + gap < n; i++) {
          if (A.cmp(A.get(i), A.get(i + gap), i, i + gap) > 0) {
            A.swap(i, i + gap);
            swapped = true;
          }
        }
      }
    },

    "merge-sort"(A) {
      const buf = A.aux(A.n);
      const sort = (lo, hi) => {
        if (hi - lo < 2) return;
        const mid = lo + ((hi - lo) >> 1);
        sort(lo, mid);
        sort(mid, hi);
        for (let k = lo; k < hi; k++) buf.set(k, A.get(k));
        let i = lo;
        let j = mid;
        for (let k = lo; k < hi; k++) {
          if (j >= hi) A.set(k, buf.get(i++));
          else if (i >= mid) A.set(k, buf.get(j++));
          else {
            const x = buf.get(i);
            const y = buf.get(j);
            if (A.cmp(x, y, i, j) <= 0) {
              A.set(k, x);
              i++;
            } else {
              A.set(k, y);
              j++;
            }
          }
        }
      };
      sort(0, A.n);
    },

    "merge-sort-bottom-up"(A) {
      const n = A.n;
      const buf = A.aux(n);
      for (let width = 1; width < n; width *= 2) {
        for (let lo = 0; lo + width < n; lo += 2 * width) {
          const mid = lo + width;
          const hi = Math.min(lo + 2 * width, n);
          for (let k = lo; k < hi; k++) buf.set(k, A.get(k));
          let i = lo;
          let j = mid;
          for (let k = lo; k < hi; k++) {
            if (j >= hi) A.set(k, buf.get(i++));
            else if (i >= mid) A.set(k, buf.get(j++));
            else {
              const x = buf.get(i);
              const y = buf.get(j);
              if (A.cmp(x, y, i, j) <= 0) {
                A.set(k, x);
                i++;
              } else {
                A.set(k, y);
                j++;
              }
            }
          }
        }
      }
    },

    "quick-sort-hoare"(A) {
      const partition = (lo, hi) => {
        const pivot = A.get(lo + ((hi - lo) >> 1));
        let i = lo - 1;
        let j = hi + 1;
        for (;;) {
          do i++; while (A.cmp(A.get(i), pivot, i, -1) < 0);
          do j--; while (A.cmp(A.get(j), pivot, j, -1) > 0);
          if (i >= j) return j;
          A.swap(i, j);
        }
      };
      const sort = (lo, hi) => {
        while (lo < hi) {
          const p = partition(lo, hi);
          if (p - lo < hi - p) {
            sort(lo, p);
            lo = p + 1;
          } else {
            sort(p + 1, hi);
            hi = p;
          }
        }
      };
      sort(0, A.n - 1);
    },

    "quick-sort-lomuto"(A) {
      const partition = (lo, hi) => {
        A.swap(lo + ((hi - lo) >> 1), hi);
        const pivot = A.get(hi);
        let i = lo;
        for (let j = lo; j < hi; j++) {
          if (A.cmp(A.get(j), pivot, j, hi) < 0) {
            if (i !== j) A.swap(i, j);
            i++;
          }
        }
        if (i !== hi) A.swap(i, hi);
        return i;
      };
      const sort = (lo, hi) => {
        while (lo < hi) {
          const p = partition(lo, hi);
          if (p - lo < hi - p) {
            sort(lo, p - 1);
            lo = p + 1;
          } else {
            sort(p + 1, hi);
            hi = p - 1;
          }
        }
      };
      sort(0, A.n - 1);
    },

    "quick-sort-3way"(A) {
      const sort = (lo, hi) => {
        while (lo < hi) {
          const pivot = A.get(lo + ((hi - lo) >> 1));
          let lt = lo;
          let i = lo;
          let gt = hi;
          while (i <= gt) {
            const x = A.get(i);
            if (A.cmp(x, pivot, i, -1) < 0) {
              if (lt !== i) A.swap(lt, i);
              lt++;
              i++;
            } else if (A.cmp(x, pivot, i, -1) > 0) {
              if (i !== gt) A.swap(i, gt);
              gt--;
            } else {
              i++;
            }
          }
          if (lt - lo < hi - gt) {
            sort(lo, lt - 1);
            lo = gt + 1;
          } else {
            sort(gt + 1, hi);
            hi = lt - 1;
          }
        }
      };
      sort(0, A.n - 1);
    },

    "intro-sort"(A) {
      const n = A.n;
      if (n < 2) return;
      // heap-sort's sift-down on the heap a[base..base+size), heap index k at a[base + k].
      const siftDown = (base, i, size) => {
        for (;;) {
          let child = 2 * i + 1;
          if (child >= size) return;
          let cv = A.get(base + child);
          if (child + 1 < size) {
            const rv = A.get(base + child + 1);
            if (A.cmp(rv, cv, base + child + 1, base + child) > 0) {
              child++;
              cv = rv;
            }
          }
          if (A.cmp(cv, A.get(base + i), base + child, base + i) <= 0) return;
          A.swap(base + i, base + child);
          i = child;
        }
      };
      const heapSort = (lo, hi) => {
        const size = hi - lo + 1;
        for (let i = Math.floor(size / 2) - 1; i >= 0; i--) siftDown(lo, i, size);
        for (let end = size - 1; end > 0; end--) {
          A.swap(lo, lo + end);
          siftDown(lo, 0, end);
        }
      };
      const partition = (lo, hi, pivot) => {
        let i = lo - 1;
        let j = hi + 1;
        for (;;) {
          do i++; while (A.cmp(A.get(i), pivot, i, -1) < 0);
          do j--; while (A.cmp(A.get(j), pivot, j, -1) > 0);
          if (i >= j) return j;
          A.swap(i, j);
        }
      };
      const loop = (lo, hi, depth) => {
        while (hi - lo + 1 > 16) {
          if (depth === 0) {
            heapSort(lo, hi);
            return;
          }
          depth--;
          const mid = lo + ((hi - lo) >> 1);
          const x = A.get(lo);
          const y = A.get(mid);
          const z = A.get(hi);
          let pivot;
          if (A.cmp(x, y, lo, mid) < 0) {
            if (A.cmp(y, z, mid, hi) < 0) pivot = y;
            else if (A.cmp(x, z, lo, hi) < 0) pivot = z;
            else pivot = x;
          } else if (A.cmp(x, z, lo, hi) < 0) pivot = x;
          else if (A.cmp(y, z, mid, hi) < 0) pivot = z;
          else pivot = y;
          const p = partition(lo, hi, pivot);
          if (p - lo < hi - p) {
            loop(lo, p, depth);
            lo = p + 1;
          } else {
            loop(p + 1, hi, depth);
            hi = p;
          }
        }
      };
      let lg = 0;
      for (let m = n; m > 1; m = Math.floor(m / 2)) lg++;
      loop(0, n - 1, 2 * lg);
      // The final pass is insertion-sort over the whole array.
      for (let i = 1; i < n; i++) {
        const key = A.get(i);
        let j = i;
        while (j > 0) {
          const x = A.get(j - 1);
          if (A.cmp(x, key, j - 1, -1) <= 0) break;
          A.set(j, x);
          j--;
        }
        A.set(j, key);
      }
    },

    "heap-sort"(A) {
      const siftDown = (i, n) => {
        for (;;) {
          let child = 2 * i + 1;
          if (child >= n) return;
          let cv = A.get(child);
          if (child + 1 < n) {
            const rv = A.get(child + 1);
            if (A.cmp(rv, cv, child + 1, child) > 0) {
              child++;
              cv = rv;
            }
          }
          if (A.cmp(cv, A.get(i), child, i) <= 0) return;
          A.swap(i, child);
          i = child;
        }
      };
      const n = A.n;
      for (let i = Math.floor(n / 2) - 1; i >= 0; i--) siftDown(i, n);
      for (let end = n - 1; end > 0; end--) {
        A.swap(0, end);
        siftDown(0, end);
      }
    },

    "counting-sort"(A) {
      const n = A.n;
      if (n < 2) return;
      const [lo, hi] = minMax(A);
      const k = hi - lo + 1;
      const count = A.aux(k);
      for (let i = 0; i < n; i++) {
        const v = A.get(i) - lo;
        count.set(v, count.get(v) + 1);
      }
      for (let v = 1; v < k; v++) count.set(v, count.get(v) + count.get(v - 1));
      const out = A.aux(n);
      for (let i = n - 1; i >= 0; i--) {
        const x = A.get(i);
        const c = count.get(x - lo) - 1;
        count.set(x - lo, c);
        out.set(c, x);
      }
      for (let i = 0; i < n; i++) A.set(i, out.get(i));
    },

    "pigeonhole-sort"(A) {
      const n = A.n;
      if (n < 2) return;
      const [lo, hi] = minMax(A);
      const k = hi - lo + 1;
      const holes = A.lists(k);
      for (let i = 0; i < n; i++) {
        const x = A.get(i);
        holes.push(x - lo, x);
      }
      let out = 0;
      for (let h = 0; h < k; h++) {
        for (let j = 0; j < holes.length(h); j++) A.set(out++, holes.get(h, j));
      }
    },

    "radix-sort-lsd"(A) {
      const n = A.n;
      if (n < 2) return;
      const [lo, hi] = minMax(A);
      const span = hi - lo;
      const out = A.aux(n);
      const count = A.aux(10);
      for (let exp = 1; Math.floor(span / exp) > 0; exp *= 10) {
        for (let d = 0; d < 10; d++) count.set(d, 0);
        for (let i = 0; i < n; i++) {
          const d = Math.floor((A.get(i) - lo) / exp) % 10;
          count.set(d, count.get(d) + 1);
        }
        for (let d = 1; d < 10; d++) count.set(d, count.get(d) + count.get(d - 1));
        for (let i = n - 1; i >= 0; i--) {
          const x = A.get(i);
          const d = Math.floor((x - lo) / exp) % 10;
          const c = count.get(d) - 1;
          count.set(d, c);
          out.set(c, x);
        }
        for (let i = 0; i < n; i++) A.set(i, out.get(i));
      }
    },

    "gravity-sort"(A) {
      const n = A.n;
      if (n < 2) return;
      const [lo, hi] = minMax(A);
      const keys = A.aux(n);
      const cnt = A.aux(hi - lo + 1); // cnt[v] = number of keys equal to v
      for (let i = 0; i < n; i++) {
        const k = A.get(i) - lo;
        keys.set(i, k);
        cnt.set(k, cnt.get(k) + 1);
      }
      // a[i] = lo + beads in row i throughout; drop rod t, top layer first.
      let c = 0; // beads on rod t = keys > t
      for (let t = hi - lo - 1; t >= 0; t--) {
        c += cnt.get(t + 1);
        for (let i = 0; i < n; i++) {
          const loses = keys.get(i) > t;
          const gains = i >= n - c;
          if (loses !== gains) A.set(i, A.get(i) + (gains ? 1 : -1));
        }
      }
    },
  };

  /**
   * Runs an algorithm on a copy of `input`.
   * options.record: keep the event trace (for the visualizer).
   * options.maxEvents: abort with TraceLimitError beyond this many events.
   */
  function trace(algoId, input, options = {}) {
    const fn = ALGORITHMS[algoId];
    if (!fn) throw new Error(`unknown algorithm: ${algoId}`);
    const tracer = new Tracer(input, !!options.record, options.maxEvents || 8000000);
    fn(tracer);
    return {
      output: tracer.a,
      counts: tracer.counts,
      eventCount: tracer.len,
      events: tracer.record ? tracer.buf.subarray(0, 3 * tracer.len) : null,
    };
  }

  function emptyCounts() {
    return { comparisons: 0, swaps: 0, reads: 0, writes: 0, auxReads: 0, auxWrites: 0 };
  }

  /**
   * Applies recorded event k to `arr` and adds it to `counts`; returns the opcode.
   * Replaying every event of a trace onto the input reproduces the output and the counts.
   */
  function applyEvent(arr, events, k, counts) {
    const op = events[3 * k];
    const x = events[3 * k + 1];
    const y = events[3 * k + 2];
    switch (op) {
      case OP.READ:
        counts.reads++;
        break;
      case OP.WRITE:
        counts.writes++;
        arr[x] = y;
        break;
      case OP.SWAP: {
        counts.swaps++;
        counts.reads += 2;
        counts.writes += 2;
        const t = arr[x];
        arr[x] = arr[y];
        arr[y] = t;
        break;
      }
      case OP.CMP:
        counts.comparisons++;
        break;
      case OP.AUX_READ:
        counts.auxReads++;
        break;
      case OP.AUX_WRITE:
        counts.auxWrites++;
        break;
    }
    return op;
  }

  return { OP, ALGORITHMS, TraceLimitError, trace, emptyCounts, applyEvent };
});
