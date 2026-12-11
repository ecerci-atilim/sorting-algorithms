/*
 * Visualizer: records a trace with the instrumented reference
 * (SortLabTrace), replays it event by event and draws the array with one of
 * several renderers. Renderers only read the replay state, so adding a new
 * view means adding one function to RENDERERS.
 */
(function (root) {
  "use strict";

  const T = root.SortLabTrace;
  const S = root.SortLabSound || null; // optional: site/js/sound.js
  const { OP } = T;
  const MAX_TONES = 64; // tone samples kept per frame; sound.js thins them further

  // Playback cost per opcode: reads and auxiliary-buffer accesses are cheap so
  // the animation's tempo follows comparisons and writes.
  const COST = [];
  COST[OP.READ] = 0.25;
  COST[OP.WRITE] = 1;
  COST[OP.SWAP] = 1;
  COST[OP.CMP] = 1;
  COST[OP.AUX_READ] = 0.25;
  COST[OP.AUX_WRITE] = 0.25;

  const MARK_PRIORITY = { read: 1, compare: 2, write: 3 };
  const MAX_MARKS = 48;
  const MAX_EVENTS = 8000000;

  // ------------------------------------------------------------------ inputs

  function mulberry32(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** Values 1..n (a permutation) except few-unique, which uses 8 levels. */
  function makeInput(dist, n, seed) {
    const rnd = mulberry32(seed * 7919 + n);
    const a = Array.from({ length: n }, (_, i) => i + 1);
    switch (dist) {
      case "sorted":
        return a;
      case "reversed":
        return a.reverse();
      case "nearly-sorted":
        for (let k = 0; k < Math.max(1, Math.floor(n / 20)); k++) {
          const i = Math.floor(rnd() * n);
          const j = Math.min(n - 1, i + 1 + Math.floor(rnd() * 4));
          [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
      case "few-unique":
        return a.map(() => Math.ceil(((1 + Math.floor(rnd() * 8)) * n) / 8));
      default:
        for (let i = n - 1; i > 0; i--) {
          const j = Math.floor(rnd() * (i + 1));
          [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }
  }

  // ------------------------------------------------------------------ colors

  // Theme variables live on :root, so read them there (the canvas may not be attached yet).
  function readColors() {
    const cs = getComputedStyle(document.documentElement);
    const v = (name) => cs.getPropertyValue(name).trim();
    return {
      surface: v("--surface-1"),
      grid: v("--grid"),
      text: v("--text-secondary"),
      fg: v("--text-primary"),
      bar: v("--viz-bar"),
      read: v("--viz-read"),
      compare: v("--viz-compare"),
      write: v("--viz-write"),
      done: v("--viz-done"),
      dark: cs.colorScheme === "dark",
    };
  }

  function hue(s, v) {
    const t = (v - s.lo) / (s.hi - s.lo || 1);
    return `hsl(${Math.round(t * 300)} 75% ${s.colors.dark ? 58 : 50}%)`;
  }

  function markColor(s, i) {
    const m = s.marks.get(i);
    if (m) return s.colors[m === "compare" ? "compare" : m];
    if (s.sweep >= 0 && i < s.sweep) return s.colors.done; // the "is it sorted?" pass after the run
    return null;
  }

  // Color views keep each element's hue; the element being touched is drawn in
  // the text color (black, or white in dark mode) and the final check in green.
  function fillFor(s, i) {
    if (s.marks.has(i)) return s.colors.fg;
    if (s.sweep >= 0 && i < s.sweep) return s.colors.done;
    return hue(s, s.arr[i]);
  }

  // Where arr[i] belongs: the nearest position its value occupies in the sorted
  // input (so equal values count as in place anywhere in their run). Values that
  // are not in the input (gravity sort's intermediate rows) use their insertion point.
  function targetOf(s, i) {
    const a = s.sorted;
    const v = s.arr[i];
    let lo = 0;
    let hi = a.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (a[mid] < v) lo = mid + 1;
      else hi = mid;
    }
    const first = lo;
    hi = a.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (a[mid] <= v) lo = mid + 1;
      else hi = mid;
    }
    const last = Math.max(first, lo - 1);
    return Math.min(a.length - 1, Math.max(first, Math.min(i, last)));
  }

  // ------------------------------------------------------------------ renderers

  const RENDERERS = {
    bars(ctx, s, W, H) {
      const n = s.arr.length;
      const pad = 10;
      const w = (W - 2 * pad) / n;
      const gap = w >= 4 ? 1 : 0;
      const avail = H - 2 * pad;
      for (let i = 0; i < n; i++) {
        const h = Math.max(1, (s.arr[i] / s.hi) * avail);
        ctx.fillStyle = markColor(s, i) || s.colors.bar;
        ctx.fillRect(pad + i * w, H - pad - h, Math.max(1, w - gap), h);
      }
    },

    // Bars colored by value: sorted = a smooth rainbow staircase.
    colorBars(ctx, s, W, H) {
      const n = s.arr.length;
      const pad = 10;
      const w = (W - 2 * pad) / n;
      const gap = w >= 4 ? 1 : 0;
      const avail = H - 2 * pad;
      for (let i = 0; i < n; i++) {
        const h = Math.max(1, (s.arr[i] / s.hi) * avail);
        ctx.fillStyle = fillFor(s, i);
        ctx.fillRect(pad + i * w, H - pad - h, Math.max(1, w - gap), h);
      }
    },

    dots(ctx, s, W, H) {
      const n = s.arr.length;
      const pad = 12;
      const w = (W - 2 * pad) / n;
      const r = Math.max(1.5, Math.min(4, w * 0.45));
      const avail = H - 2 * pad;
      for (let i = 0; i < n; i++) {
        const x = pad + (i + 0.5) * w;
        const y = H - pad - (s.arr[i] / s.hi) * avail;
        const mc = markColor(s, i);
        ctx.fillStyle = mc || s.colors.bar;
        ctx.beginPath();
        ctx.arc(x, y, mc ? r + 1.5 : r, 0, Math.PI * 2);
        ctx.fill();
      }
    },

    // Polar bars: angle = position, length = value. Sorted = one smooth spiral.
    spiral(ctx, s, W, H) {
      const n = s.arr.length;
      const cx = W / 2;
      const cy = H / 2;
      const R = Math.min(W, H) / 2 - 14;
      const step = (2 * Math.PI) / n;
      const span = s.hi - s.lo || 1;
      for (let i = 0; i < n; i++) {
        const a0 = i * step - Math.PI / 2;
        const r = R * (0.06 + (0.94 * (s.arr[i] - s.lo)) / span);
        ctx.fillStyle = fillFor(s, i);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r, a0, a0 + step + 0.004);
        ctx.closePath();
        ctx.fill();
      }
    },

    // Disparity circle: angle = position, distance from the center = how close
    // the value is to the position it belongs in. Sorted = a perfect circle.
    circle(ctx, s, W, H) {
      const n = s.arr.length;
      const cx = W / 2;
      const cy = H / 2;
      const R = Math.min(W, H) / 2 - 16;
      const r = Math.max(1.5, Math.min(4, (Math.PI * R) / n));
      ctx.strokeStyle = s.colors.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < n; i++) {
        const dist = R * (1 - Math.abs(i - targetOf(s, i)) / n);
        const a = (2 * Math.PI * i) / n - Math.PI / 2;
        ctx.fillStyle = fillFor(s, i);
        ctx.beginPath();
        ctx.arc(cx + dist * Math.cos(a), cy + dist * Math.sin(a), s.marks.has(i) ? r + 1.5 : r, 0, Math.PI * 2);
        ctx.fill();
      }
    },

    // Disparity chords: a line from each element's position on the circle to
    // the position it belongs in. Elements in place are dots; sorted = only dots.
    chords(ctx, s, W, H) {
      const n = s.arr.length;
      const cx = W / 2;
      const cy = H / 2;
      const R = Math.min(W, H) / 2 - 16;
      const r = Math.max(1, Math.min(3, (Math.PI * R) / n));
      const px = (i) => cx + R * Math.cos((2 * Math.PI * i) / n - Math.PI / 2);
      const py = (i) => cy + R * Math.sin((2 * Math.PI * i) / n - Math.PI / 2);
      ctx.strokeStyle = s.colors.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();
      const thin = n > 512 ? 0.6 : 1;
      for (let i = 0; i < n; i++) {
        const t = targetOf(s, i);
        const marked = s.marks.has(i);
        ctx.fillStyle = ctx.strokeStyle = fillFor(s, i);
        if (t !== i) {
          ctx.lineWidth = marked ? 2.5 : thin;
          ctx.beginPath();
          ctx.moveTo(px(i), py(i));
          ctx.lineTo(px(t), py(t));
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(px(i), py(i), marked ? r + 1.5 : r, 0, Math.PI * 2);
        ctx.fill();
      }
    },

    // Color ring: each position is a wedge colored by its value. Sorted = a smooth color wheel.
    ring(ctx, s, W, H) {
      const n = s.arr.length;
      const cx = W / 2;
      const cy = H / 2;
      const R = Math.min(W, H) / 2 - 22;
      const inner = R * 0.58;
      const step = (2 * Math.PI) / n;
      for (let i = 0; i < n; i++) {
        const a0 = i * step - Math.PI / 2;
        const a1 = a0 + step + 0.004;
        ctx.fillStyle = hue(s, s.arr[i]);
        ctx.beginPath();
        ctx.arc(cx, cy, R, a0, a1);
        ctx.arc(cx, cy, inner, a1, a0, true);
        ctx.closePath();
        ctx.fill();
        const mc = markColor(s, i);
        if (mc) {
          ctx.strokeStyle = mc;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(cx, cy, R + 8, a0, a0 + Math.max(step, 0.03));
          ctx.stroke();
        }
      }
    },

    // Mesh: positions fill a grid row by row, each cell colored by its value.
    // Sorted = a smooth color gradient.
    mesh(ctx, s, W, H) {
      const n = s.arr.length;
      const pad = 10;
      const cols = Math.max(1, Math.ceil(Math.sqrt((n * (W - 2 * pad)) / (H - 2 * pad))));
      const rows = Math.ceil(n / cols);
      const cell = Math.min((W - 2 * pad) / cols, (H - 2 * pad) / rows);
      const x0 = (W - cols * cell) / 2;
      const y0 = (H - rows * cell) / 2;
      const gap = cell >= 8 ? 1 : 0;
      for (let i = 0; i < n; i++) {
        ctx.fillStyle = fillFor(s, i);
        ctx.fillRect(x0 + (i % cols) * cell, y0 + Math.floor(i / cols) * cell, cell - gap, cell - gap);
      }
    },
  };

  const MODES = [
    { id: "bars", name: "Bars" },
    { id: "colorBars", name: "Color bars" },
    { id: "dots", name: "Dots" },
    { id: "spiral", name: "Spiral" },
    { id: "circle", name: "Circle" },
    { id: "chords", name: "Chords" },
    { id: "ring", name: "Ring" },
    { id: "mesh", name: "Mesh" },
  ];

  // ------------------------------------------------------------------ player

  class Player {
    constructor(canvas, onUpdate) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.onUpdate = onUpdate || (() => {});
      this.mode = "bars";
      this.opsPerSecond = 400;
      this.playing = false;
      this.raf = 0;
      this.tones = []; // pitches (0..1) of elements touched since the last frame
      this.toneSkip = 1;
      this.toneTick = 0;
      this.colors = readColors();
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(canvas.parentElement);
      this.onTheme = () => {
        this.colors = readColors();
        this.draw();
      };
      window.addEventListener("sortlab:theme", this.onTheme);
      this.media = window.matchMedia("(prefers-color-scheme: dark)");
      this.media.addEventListener("change", this.onTheme);
    }

    destroy() {
      this.playing = false;
      if (this.raf > 0) cancelAnimationFrame(this.raf);
      this.raf = 0;
      this.resizeObserver.disconnect();
      window.removeEventListener("sortlab:theme", this.onTheme);
      this.media.removeEventListener("change", this.onTheme);
    }

    resize() {
      const box = this.canvas.parentElement.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      this.W = box.width;
      this.H = box.height;
      this.canvas.width = Math.round(box.width * dpr);
      this.canvas.height = Math.round(box.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.draw();
    }

    load(algoId, input) {
      this.pause();
      this.input = input.slice();
      this.error = null;
      try {
        this.trace = T.trace(algoId, input, { record: true, maxEvents: MAX_EVENTS });
      } catch (e) {
        this.trace = null;
        this.error = e instanceof T.TraceLimitError
          ? `This run needs more than ${MAX_EVENTS.toLocaleString("en-US")} recorded operations. Pick a smaller n.`
          : String(e && e.message ? e.message : e);
      }
      let lo = Infinity;
      let hi = -Infinity;
      for (const v of input) {
        if (v < lo) lo = v;
        if (v > hi) hi = v;
      }
      this.lo = lo === Infinity ? 0 : lo;
      this.hi = hi === -Infinity ? 1 : Math.max(1, hi);
      this.sorted = input.slice().sort((a, b) => a - b);
      this.reset();
    }

    get total() {
      return this.trace ? this.trace.eventCount : 0;
    }

    reset() {
      this.pause();
      this.arr = this.input ? this.input.slice() : [];
      this.k = 0;
      this.budget = 0;
      this.counts = T.emptyCounts();
      this.marks = new Map();
      this.sweep = -1;
      this.tones.length = 0;
      this.done = this.total === 0 && !!this.trace;
      this.draw();
      this.emit();
    }

    // Records the pitch of arr[i] for the sound, keeping every toneSkip-th one.
    tone(i) {
      if (i < 0 || this.tones.length >= MAX_TONES || this.toneTick++ % this.toneSkip) return;
      this.tones.push((this.arr[i] - this.lo) / (this.hi - this.lo || 1));
    }

    // Hands the recorded pitches to the sound module as `span` seconds of playback.
    flushTones(span) {
      if (this.tones.length && S) S.play(this.tones, span);
      this.tones.length = 0;
      this.toneTick = 0;
    }

    mark(i, type) {
      if (i < 0) return;
      const prev = this.marks.get(i);
      if (prev && MARK_PRIORITY[prev] >= MARK_PRIORITY[type]) return;
      this.marks.delete(i);
      this.marks.set(i, type);
      if (this.marks.size > MAX_MARKS) this.marks.delete(this.marks.keys().next().value);
    }

    // Applies events until `units` of playback cost are spent; returns the leftover (<= 0 when spent).
    advance(units) {
      if (!this.trace || this.k >= this.total) return 0;
      const ev = this.trace.events;
      const sound = !!(S && S.enabled);
      // About 16 pitch samples per frame, spread over all of its events.
      this.toneSkip = Math.max(1, Math.floor(units / 16));
      this.spent = 0;
      this.marks.clear();
      while (this.k < this.total && units > 0) {
        const op = T.applyEvent(this.arr, ev, this.k, this.counts);
        const x = ev[3 * this.k + 1];
        const y = ev[3 * this.k + 2];
        units -= COST[op];
        this.spent += COST[op];
        if (op === OP.READ) this.mark(x, "read");
        else if (op === OP.CMP) {
          this.mark(x, "compare");
          this.mark(y, "compare");
        } else if (op === OP.WRITE) this.mark(x, "write");
        else if (op === OP.SWAP) {
          this.mark(x, "write");
          this.mark(y, "write");
        }
        // Auxiliary-buffer accesses have no array element to sound.
        if (sound && op <= OP.CMP) this.tone(op === OP.CMP && x < 0 ? y : x);
        this.k++;
      }
      if (this.k >= this.total) this.finishPlayback();
      return units;
    }

    finishPlayback() {
      this.done = true;
      this.marks.clear();
      this.sweep = 0;
      this.ensureLoop();
    }

    play() {
      if (!this.trace) return;
      if (S) S.resume(); // play() runs from a click, which lets the browser start audio
      if (this.done) this.reset();
      this.playing = true;
      this.ensureLoop();
      this.emit();
    }

    pause() {
      if (!this.playing) return;
      this.playing = false;
      this.emit();
    }

    toggle() {
      if (this.playing) this.pause();
      else this.play();
    }

    step() {
      if (!this.trace) return;
      this.pause();
      if (this.done) return;
      if (S) S.resume();
      this.advance(1);
      this.flushTones(0.12);
      this.draw();
      this.emit();
    }

    finish() {
      if (!this.trace) return;
      this.pause();
      const ev = this.trace.events;
      while (this.k < this.total) T.applyEvent(this.arr, ev, this.k++, this.counts);
      this.done = true;
      this.marks.clear();
      this.sweep = -1; // jump straight to the result, no check animation
      this.draw();
      this.emit();
      this.ensureLoop();
    }

    setMode(mode) {
      this.mode = mode;
      this.draw();
      this.ensureLoop();
    }

    // One animation loop at a time; this.raf is -1 while a tick runs.
    ensureLoop() {
      if (this.raf) return;
      this.last = performance.now();
      const tick = (now) => {
        this.raf = -1;
        if (!this.canvas.isConnected) {
          this.raf = 0;
          return;
        }
        // Capped so a background tab does not jump ahead, but loose enough for slow displays.
        const dt = Math.min(0.25, (now - this.last) / 1000);
        this.last = now;
        if (this.playing) {
          this.budget += dt * this.opsPerSecond;
          if (this.budget > 0) {
            this.budget = Math.min(0, this.advance(this.budget));
            // The notes cover the time these events stand for: one slow event rings longer.
            this.flushTones(Math.min(0.25, Math.max(dt, this.spent / this.opsPerSecond)));
          }
          if (this.done) this.playing = false;
          this.emit();
        }
        if (this.sweep >= 0) {
          const from = Math.floor(this.sweep);
          this.sweep += (this.arr.length * dt) / 0.7;
          const to = Math.min(this.arr.length, Math.floor(this.sweep));
          if (S && S.enabled && to > from) {
            this.toneSkip = Math.max(1, Math.floor((to - from) / 16));
            for (let i = from; i < to; i++) this.tone(i);
            this.flushTones(dt);
          }
          if (this.sweep > this.arr.length) this.sweep = -1; // check done: back to normal colors
        }
        this.draw();
        const animating = this.playing || this.sweep >= 0;
        this.raf = animating ? requestAnimationFrame(tick) : 0;
      };
      this.raf = requestAnimationFrame(tick);
    }

    draw() {
      if (!this.W || !this.arr) return;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.W, this.H);
      if (!this.arr.length) return;
      RENDERERS[this.mode](ctx, {
        arr: this.arr,
        lo: this.lo,
        hi: this.hi,
        marks: this.marks,
        sweep: this.sweep,
        sorted: this.sorted,
        colors: this.colors,
      }, this.W, this.H);
    }

    emit() {
      this.onUpdate({
        k: this.k,
        total: this.total,
        counts: this.counts,
        playing: this.playing,
        done: this.done,
        error: this.error,
      });
    }
  }

  root.SortLabViz = { Player, MODES, makeInput };
})(typeof self !== "undefined" ? self : this);
