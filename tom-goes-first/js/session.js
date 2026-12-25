/* Story progress and the single completion result handed to the main game. No storage. */
(function (root) {
  'use strict';
  function createSession({ count = 5, onResult } = {}) {
    const stars = new Array(count).fill(0);
    let current = 0;
    let result = null;
    function finish(status) {
      if (result) return null; // one result per session, ever
      const cleared = stars.filter(Boolean).length;
      result = Object.freeze({
        game: 'tom-goes-first', version: 1, status, success: status === 'win',
        levelsCleared: cleared, stars: Object.freeze(stars.slice()),
        totalStars: stars.reduce((a, b) => a + b, 0),
      });
      if (onResult) onResult(result);
      return result;
    }
    return {
      get level() { return current; },
      get done() { return result !== null; },
      get result() { return result; },
      stars: () => stars.slice(),
      // Only the level currently being played can be cleared, and only with 1-3 stars.
      clearLevel(index, n) {
        if (result || index !== current || !(n >= 1 && n <= 3)) return false;
        stars[index] = n;
        if (current < count - 1) current += 1;
        else if (stars.every(Boolean)) finish('win');
        return true;
      },
      quit: () => finish('quit'),
    };
  }
  root.TGF = root.TGF || {};
  root.TGF.createSession = createSession;
  if (typeof module !== 'undefined') module.exports = root.TGF;
})(typeof window !== 'undefined' ? window : globalThis);
