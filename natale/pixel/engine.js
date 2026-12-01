(function (root) {
  // Motore pixel puro: nessuno stato globale, disegna solo su un contesto 2D passato dal chiamante.
  function defaultPal() {
    if (typeof module !== 'undefined' && module.exports) return require('./sprites.js').PAL;
    return root.PixelSprites ? root.PixelSprites.PAL : undefined;
  }

  const api = {
    fitScene(viewW, viewH, baseW = 90, baseH = 160) {
      const scale = Math.max(1, Math.min(Math.floor(viewW / baseW), Math.floor(viewH / baseH)));
      const cols = Math.floor(viewW / scale);
      const rows = Math.floor(viewH / scale);
      return {
        scale: scale,
        cols: cols,
        rows: rows,
        ox: Math.floor((cols - baseW) / 2),
        oy: Math.floor((rows - baseH) / 2)
      };
    },

    drawSprite(ctx, rows, x, y, opts) {
      const o = opts || {};
      const pal = o.pal || defaultPal();
      const flip = !!o.flip;
      const dy = o.dy || function () { return 0; };
      let width = 0;
      if (flip) for (const r of rows) if (r.length > width) width = r.length;
      for (let row = 0; row < rows.length; row++) {
        const line = rows[row];
        for (let col = 0; col < line.length; col++) {
          const ch = line[col];
          if (ch === '.') continue;
          ctx.fillStyle = pal[ch];
          const px = flip ? x + (width - 1 - col) : x + col;
          ctx.fillRect(px, y + row + dy(col, row), 1, 1);
        }
      }
    },

    progressStops(total, trackCols, dinoCols) {
      if (total === 1) return [0];
      const span = trackCols - dinoCols;
      const stops = [];
      for (let i = 0; i < total; i++) stops.push(Math.floor(i * span / (total - 1)));
      return stops;
    }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PixelEngine = api;
})(this);
