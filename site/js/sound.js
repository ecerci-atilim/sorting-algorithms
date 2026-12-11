/*
 * Sound for the visualizer: every element the animation touches plays a short
 * tone whose pitch follows its value (low values low, high values high), and
 * the "is it sorted?" pass at the end becomes one rising sweep.
 *
 * Off by default. Browsers only start audio after a click, so the AudioContext
 * is created by setEnabled() and resumed by resume(), both called from click
 * handlers. The choice and the volume are remembered in localStorage.
 */
(function (root) {
  "use strict";

  const STORE = "sortlab.sound";
  const LOW_HZ = 120;
  const HIGH_HZ = 1220;
  const MAX_NOTES = 4; // per call, i.e. per animation frame
  const PEAK = 0.2;

  function load() {
    try {
      const saved = JSON.parse(root.localStorage.getItem(STORE) || "{}");
      return {
        enabled: saved.enabled === true,
        volume: typeof saved.volume === "number" ? Math.min(1, Math.max(0, saved.volume)) : 0.5,
      };
    } catch (e) {
      return { enabled: false, volume: 0.5 };
    }
  }

  const state = load();
  let ctx = null;
  let master = null;

  function save() {
    try {
      root.localStorage.setItem(STORE, JSON.stringify(state));
    } catch (e) {
      // storage can be unavailable (private mode, file:// in some browsers); sound still works
    }
  }

  function context() {
    if (ctx) return ctx;
    const AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    const compressor = ctx.createDynamicsCompressor(); // keeps overlapping notes from clipping
    master = ctx.createGain();
    master.gain.value = state.volume;
    master.connect(compressor);
    compressor.connect(ctx.destination);
    return ctx;
  }

  function note(t, start, length) {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.value = LOW_HZ + (HIGH_HZ - LOW_HZ) * Math.min(1, Math.max(0, t));
    env.gain.setValueAtTime(0, start);
    env.gain.linearRampToValueAtTime(PEAK, start + 0.004);
    env.gain.setValueAtTime(PEAK, start + length * 0.4);
    env.gain.linearRampToValueAtTime(0, start + length);
    osc.connect(env);
    env.connect(master);
    osc.start(start);
    osc.stop(start + length + 0.01);
  }

  const Sound = {
    get enabled() {
      return state.enabled;
    },
    get volume() {
      return state.volume;
    },
    get supported() {
      return !!(root.AudioContext || root.webkitAudioContext);
    },

    setEnabled(on) {
      state.enabled = !!on;
      save();
      if (state.enabled) this.resume();
      else if (ctx && ctx.state === "running") ctx.suspend();
    },

    setVolume(v) {
      state.volume = Math.min(1, Math.max(0, v));
      save();
      if (master) master.gain.setTargetAtTime(state.volume, ctx.currentTime, 0.02);
    },

    /** Call from a click handler: browsers keep audio suspended until a user gesture. */
    resume() {
      if (!state.enabled) return;
      const c = context();
      if (c && c.state === "suspended") c.resume();
    },

    /**
     * Plays `values` (each in [0, 1]) as a run of notes spread over `span` seconds,
     * the time the frame they came from stands for. Long runs are thinned evenly.
     */
    play(values, span) {
      if (!state.enabled || !values.length || !ctx || ctx.state !== "running") return;
      const count = Math.min(MAX_NOTES, values.length);
      const spacing = Math.max(0.004, span / count);
      const length = Math.min(0.12, Math.max(0.03, spacing * 1.6));
      const now = ctx.currentTime + 0.01;
      for (let k = 0; k < count; k++) {
        const pick = values[Math.floor(((k + 0.5) * values.length) / count)];
        note(pick, now + k * spacing, length);
      }
    },
  };

  root.SortLabSound = Sound;
})(typeof self !== "undefined" ? self : this);
