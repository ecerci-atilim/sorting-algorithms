"use strict";

// The engine's own Array.prototype.sort (V8: Timsort) with a numeric comparator.
module.exports = function builtinSort(a) {
  a.sort((x, y) => x - y);
};
