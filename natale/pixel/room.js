// La stanza di Natale in pixel art: parete, festone, camino, calze, candele, fuoco, pavimento, tappeto.
// Coordinate di composizione 90x160 + (view.ox, view.oy); parete e pavimento si estendono su tutta la vista.
(function (root) {
  'use strict';

  const FIRE = {x: 45, y: 113};
  const SPOTS = {trex: {x: -3, y: 97}, bronto: {x: 55, y: 98}, mailbox: {x: 70, y: 96}};
  const WALL_H = 114; // altezza della parete nella composizione (poi inizia il pavimento)

  function draw(ctx, t, view, opts) {
    const cols = view.cols, rows = view.rows, ox = view.ox, oy = view.oy;
    const wallEnd = oy + WALL_H; // da qui in giù: zoccolo e pavimento
    function R(x, y, w, h, col) { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); }

    // parete e carta da parati (allineate alla tela, coordinate assolute)
    R(0, 0, cols, wallEnd, '#6a3026');
    for (let x = 0; x < cols; x += 6) R(x, 0, 3, wallEnd, '#723428');
    for (let y = 8; y < wallEnd - 2; y += 10) {
      for (let x = ((y / 10 | 0) % 2) * 5 + 2; x < cols; x += 10) {
        R(x, y, 1, 1, '#8a4632'); R(x - 1, y + 1, 3, 1, '#8a4632'); R(x, y + 2, 1, 1, '#8a4632');
      }
    }

    // festone con luci, a tutta larghezza in cima alla tela
    const bulbs = ['#ff5a6a', '#ffe08a', '#5ac8ff'];
    for (let x = 0; x < cols; x++) {
      const yy = Math.round(2 + Math.abs(Math.sin(x * Math.PI / 30)) * 5);
      R(x, yy - 1, 1, 3, x % 3 ? '#1d5a30' : '#2f7e3a');
      if (x % 6 === 3) {
        R(x, yy + 2, 1, 2, bulbs[((x / 6 | 0) + Math.floor(t / 500)) % 3]);
        R(x, yy + 1, 1, 1, '#4fa04a'); // attacco della lampadina
      }
    }

    // camino di pietra
    const fx = ox + 21, fy = oy + 54;
    for (let y = 0; y < 60; y++) {
      for (let x = 0; x < 48; x++) {
        const row = y / 4 | 0, xo = (x + (row % 2 ? 4 : 0)) % 8, yo = y % 4;
        const c = (yo === 3 || xo === 7) ? '#6a5048'
          : ((yo === 0 || xo === 0) ? '#cdb49a'
            : (((row * 3 + ((x + (row % 2 ? 4 : 0)) / 8 | 0)) % 3) ? '#a88c78' : '#8a6e60'));
        R(fx + x, fy + y, 1, 1, c);
      }
    }
    // piccolo riflesso sui mattoni, a mano
    [[3, 6], [19, 14], [35, 22], [11, 30], [27, 38], [41, 46], [7, 54]].forEach(function (p) {
      R(fx + p[0], fy + p[1] + 1, 2, 1, '#cdb49a');
    });
    // bocca del camino
    R(ox + 33, oy + 80, 24, 34, '#160a0a');
    R(ox + 35, oy + 78, 20, 2, '#160a0a');
    R(ox + 37, oy + 76, 16, 2, '#160a0a');

    // mensola e calze
    R(ox + 16, oy + 48, 58, 6, '#6e3a20');
    R(ox + 16, oy + 48, 58, 1, '#c07c40');
    R(ox + 16, oy + 53, 58, 1, '#4a2416');
    [[24, '#c8302e'], [42, '#2f4fb0'], [60, '#e0a030']].forEach(function (s) {
      R(ox + s[0], oy + 54, 5, 8, s[1]); R(ox + s[0] + 2, oy + 60, 5, 3, s[1]); R(ox + s[0] - 1, oy + 54, 7, 2, '#fff4e0');
    });

    // candele
    R(ox + 21, oy + 39, 2, 9, '#fff4e0'); R(ox + 67, oy + 38, 2, 10, '#fff4e0');
    R(ox + 21, oy + 39, 1, 9, '#d8c4a8'); R(ox + 67, oy + 38, 1, 10, '#d8c4a8');
    const fl = Math.floor(t / 150) % 2;
    R(ox + 21, oy + 37 - fl, 1, 2, '#ffc844'); R(ox + 67, oy + 36 - fl, 1, 2, '#ffc844');

    // fuoco animato
    for (let f = 0; f < 4; f++) {
      const cxf = ox + 38 + f * 5, env = 1 - Math.abs(f - 1.5) / 2.5;
      const h = Math.round((8 + 10 * env) * (0.8 + 0.2 * Math.sin(t * 0.01 + f * 1.7)));
      for (let y = 0; y < h; y++) {
        const q = y / h, hw = Math.round((2 + env * 2) * Math.pow(1 - q, 0.6));
        for (let x = -hw; x <= hw; x++) {
          const d = 1 - Math.abs(x) / (hw + 0.01);
          R(cxf + x, oy + FIRE.y - y, 1, 1,
            (d > 0.5 && q < 0.45) ? '#fff2b0' : ((d > 0.2 && q < 0.75) ? '#ffc844' : (Math.abs(x) === hw || q > 0.85 ? '#e0482a' : '#ff8a2a')));
        }
      }
    }

    // zoccolo e pavimento di legno, a tutta larghezza
    for (let y = wallEnd; y < rows; y++) {
      const r = (y - wallEnd) % 5;
      R(0, y, cols, 1, r === 0 ? '#43200f' : (r === 1 ? '#6e3a22' : '#5a2c1a'));
    }

    // tappeto ovale
    for (let y = 122; y < 150; y++) {
      for (let x = 2; x < 88; x++) {
        const dx = (x + 0.5 - 45) / 43, dy = (y + 0.5 - 136) / 12, rr = dx * dx + dy * dy;
        if (rr <= 1) R(ox + x, oy + y, 1, 1, rr > 0.82 ? '#7a1622' : (rr > 0.7 ? '#e0a030' : (rr > 0.6 && rr <= 0.64 ? '#8e1c26' : '#a82430')));
      }
    }

    // velo scuro per lo sfondo del modulo
    const dim = opts && opts.dim;
    if (dim > 0) {
      ctx.fillStyle = 'rgba(26,8,14,' + dim + ')';
      ctx.fillRect(0, 0, cols, rows);
    }
  }

  const api = {draw, FIRE, SPOTS};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PixelRoom = api;
})(this);
