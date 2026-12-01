(function (root) {
  // Macchina a stati del finale: logica pura, il tempo arriva sempre da fuori (now in ms).
  // La sequenza (piega, ceralacca) parte al tocco su "Invia" e riempie l'attesa della rete;
  // l'imbucata parte solo quando la ceralacca è finita E l'esito è arrivato.
  function create(opts) {
    const o = opts || {};
    const sealMs = o.sealMs == null ? 2400 : o.sealMs;
    const postMs = o.postMs == null ? 1800 : o.postMs;
    const reopenMs = o.reopenMs == null ? 900 : o.reopenMs;
    let t0 = null;          // inizio (null = non ancora partito)
    let sealEnd = null;     // fine della ceralacca (si accorcia con skip)
    let outcome = null;     // 'ok' | 'caveat' | 'fail'
    let resolvedAt = 0;
    let skipped = false;    // "Salta": appena c'è un esito positivo si va dritti all'esito

    return {
      start(now) {
        if (t0 !== null) return;
        t0 = now;
        sealEnd = now + sealMs;
      },
      resolve(result, now) {
        if (t0 === null || outcome !== null) return;
        outcome = result;
        resolvedAt = now;
      },
      skip(now) {
        if (t0 === null || outcome === 'fail') return;
        skipped = true;
        sealEnd = Math.min(sealEnd, Math.max(now, t0));
      },
      phase(now) {
        if (t0 === null) return 'idle';
        if (outcome === 'fail') return now < resolvedAt + reopenMs ? 'reopening' : 'closed';
        if (skipped && outcome !== null) return 'done';
        if (now < sealEnd) return 'sealing';
        if (outcome === null) return 'waiting';
        return now < Math.max(sealEnd, resolvedAt) + postMs ? 'posting' : 'done';
      },
      // avanzamento 0..1 della fase corrente (per disegnare)
      progress(now) {
        if (t0 === null) return 0;
        const clamp = x => Math.max(0, Math.min(1, x));
        const ph = this.phase(now);
        if (ph === 'sealing') return clamp((now - t0) / (sealEnd - t0 || 1));
        if (ph === 'posting') return clamp((now - Math.max(sealEnd, resolvedAt)) / postMs);
        if (ph === 'reopening') return clamp((now - resolvedAt) / reopenMs);
        return ph === 'idle' ? 0 : 1;
      }
    };
  }

  const api = {create};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FinaleFlow = api;
})(this);
