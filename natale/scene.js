// Scena in pixel art (intro, transizione, sfondo del modulo) e animazioni del modulo.
// Nessuna dipendenza esterna. Con "riduci movimento" attivo nel sistema, tutto resta fermo.
const Scene = (() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const $ = id => document.getElementById(id);

  const DIM = .45;          // velo scuro dietro il modulo
  const FRAME_MS = 83;      // ~12 fotogrammi al secondo
  const LEAVE_MS = 500;     // uscita dei dinosauri
  const SHEET_DELAY = 250, SHEET_MS = 550;   // il foglio sale: 250 + 550 = 800 ms in tutto
  const TREX_W = 40;

  // ---- Intro: stanza, T-rex e brontosauro su un canvas a risoluzione logica ----------------
  function startIntro(opts){
    const canvas = $('sceneCanvas'), intro = $('intro'), page = $('page'), btn = $('introEnter');
    const ctx = canvas.getContext('2d');
    const P = PixelSprites, R = PixelRoom;
    const resume = !!(opts && opts.resume);
    let view = null;
    let mode = resume ? 'dim' : 'intro';   // 'intro' | 'leave' | 'dim'
    let dim = resume ? DIM : 0;
    let tLeave = 0, entered = false, raf = 0, lastDraw = -1e9;
    const t0 = performance.now();

    function layout(){
      view = PixelEngine.fitScene(window.innerWidth, window.innerHeight);
      canvas.width = view.cols;
      canvas.height = view.rows;
      const w = view.cols * view.scale, h = view.rows * view.scale;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      const left = (window.innerWidth - w) / 2, top = (window.innerHeight - h) / 2;
      intro.style.setProperty('--s', view.scale + 'px');
      intro.style.setProperty('--comp-x', (left + view.ox * view.scale) + 'px');
      intro.style.setProperty('--comp-y', (top + view.oy * view.scale) + 'px');
    }

    function dinos(t, slideT){
      const ox = view.ox, oy = view.oy;
      const tx = ox + R.SPOTS.trex.x, ty = oy + R.SPOTS.trex.y;
      const bx = ox + R.SPOTS.bronto.x, by = oy + R.SPOTS.bronto.y;
      let dxT = 0, dxB = 0;
      if(slideT > 0){
        const k = Math.min(1, slideT / LEAVE_MS), e = k * k;
        dxT = -Math.round(e * (tx + TREX_W + 2));
        dxB = Math.round(e * (view.cols - bx + 2));
      }
      const bob = reduced ? 0 : Math.floor(t / 600) % 2;
      const nod = reduced ? 0 : Math.floor(t / 350) % 2;
      const wag = reduced ? 0 : Math.floor(t / 260) % 2;
      const point = reduced || (t % 4600) >= 3000;
      PixelEngine.drawSprite(ctx, P.BRONTO, bx + dxB, by, {dy: (c, r) => r < 13 ? nod : (c >= 31 && r >= 27 ? -wag : 0)});
      PixelEngine.drawSprite(ctx, P.TREX, tx + dxT, ty, {dy: (c, r) => r < 31 ? -bob : 0});
      if(point) PixelEngine.drawSprite(ctx, P.TREX_ARM_POINT, tx + dxT + 28, ty + 21 - bob);
      else PixelEngine.drawSprite(ctx, Math.floor(t / 200) % 2 ? P.TREX_ARM_WAVE2 : P.TREX_ARM_WAVE1, tx + dxT + 28, ty + 17 - bob);
    }

    function render(now){
      const t = reduced ? 0 : now - t0;
      let slide = 0;
      if(mode === 'leave'){
        slide = now - tLeave;
        dim = DIM * Math.min(1, slide / (SHEET_DELAY + SHEET_MS));
      }
      R.draw(ctx, t, view, {dim: dim});
      if(mode !== 'dim') dinos(t, slide);
    }

    function tick(now){
      raf = 0;
      if(document.hidden || reduced) return;
      if(now - lastDraw >= FRAME_MS){ lastDraw = now; render(now); }
      raf = requestAnimationFrame(tick);
    }
    function run(){
      if(reduced){ render(performance.now()); return; }
      if(!raf && !document.hidden) raf = requestAnimationFrame(tick);
    }

    function finish(){
      mode = 'dim'; dim = DIM;
      intro.hidden = true;
      page.classList.remove('hold');
      page.inert = false;
      render(performance.now());
      if(opts && opts.onEnter) opts.onEnter();
      const h = document.querySelector('.step.step-active h2');
      if(h) h.focus({preventScroll: true});
    }

    function enter(){
      if(entered) return;
      entered = true;
      btn.disabled = true;
      canvas.classList.add('blur');
      if(reduced){ finish(); return; }
      mode = 'leave';
      tLeave = performance.now();
      page.classList.remove('hold');
      const desk = page.querySelector('.desk');
      if(desk && desk.animate){
        desk.animate(
          [{transform: 'translateY(60vh)', opacity: 0}, {transform: 'none', opacity: 1}],
          {duration: SHEET_MS, delay: SHEET_DELAY, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards'});
      }
      intro.classList.add('leaving');
      setTimeout(finish, SHEET_DELAY + SHEET_MS);
    }

    if(!resume) page.inert = true;   // finché l'intro è visibile il modulo non è raggiungibile
    layout();
    window.addEventListener('resize', () => { layout(); lastDraw = -1e9; render(performance.now()); });
    document.addEventListener('visibilitychange', () => { if(!document.hidden) run(); });

    if(resume){
      canvas.classList.add('blur');
      render(performance.now());
      run();
      finish();
      return;
    }
    render(performance.now());
    run();
    btn.addEventListener('click', enter);
  }

  // Passaggio da un passo del modulo al successivo: il foglio scivola di lato (~300 ms in tutto).
  async function stepSwap(oldEl, newEl, direction, commit){
    if(reduced || !oldEl.animate){ commit(); return; }
    await oldEl.animate(
      [{opacity: 1, transform: 'translateX(0)'}, {opacity: 0, transform: `translateX(${-direction * 36}px)`}],
      {duration: 140, easing: 'ease-in'}).finished;
    commit();
    newEl.animate(
      [{opacity: 0, transform: `translateX(${direction * 36}px)`}, {opacity: 1, transform: 'translateX(0)'}],
      {duration: 160, easing: 'cubic-bezier(.2,.7,.2,1)'});
  }

  function reveal(el, open){
    el.classList.toggle('open', open);
    el.inert = !open;
  }

  // Pioggia di coriandoli e stelline dal centro dello schermo.
  function burst(canvas){
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.width = canvas.clientWidth * dpr, h = canvas.height = canvas.clientHeight * dpr;
    const colors = ['#f2c14e', '#fff0c9', '#e05a47', '#4fa36a', '#ffd98c'];
    const parts = Array.from({length: 110}, () => {
      const a = rnd(0, 6.283), v = rnd(180, 760) * dpr;
      return {x: w / 2, y: h * .46, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 260 * dpr,
              s: rnd(3, 8) * dpr, rot: rnd(0, 6), vr: rnd(-9, 9), c: colors[(Math.random() * 5) | 0], round: Math.random() < .4};
    });
    const t0 = performance.now(); let last = t0;
    (function frame(now){
      const dt = Math.min(40, now - last) / 1000, age = (now - t0) / 1000; last = now;
      ctx.clearRect(0, 0, w, h);
      if(age > 2.4) return;
      for(const p of parts){
        p.vy += 900 * dpr * dt; p.vx *= .985; p.vy *= .985;
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        ctx.globalAlpha = Math.max(0, 1 - age / 2.4);
        ctx.fillStyle = p.c;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        if(p.round){ ctx.beginPath(); ctx.arc(0, 0, p.s / 2, 0, 6.283); ctx.fill(); }
        else ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2 * Math.abs(Math.cos(p.rot * 1.7)) + 1);
        ctx.restore();
      }
      requestAnimationFrame(frame);
    })(t0);
  }

  // Finale: il biglietto entra nella busta, la busta si chiude, cala la ceralacca.
  async function finale(els, captions, done){
    if(reduced){ done(); return; }
    els.caption.textContent = captions[0];
    els.envelope.className = 'envelope';
    els.screen.hidden = false;
    els.screen.animate([{opacity: 0}, {opacity: 1}], {duration: 250});
    await sleep(350);
    els.envelope.classList.add('tucked');
    await sleep(750);
    els.envelope.classList.add('closed');
    els.caption.textContent = captions[1];
    await sleep(700);
    els.envelope.classList.add('sealed');
    await sleep(380);
    els.envelope.animate(
      [{transform: 'none'}, {transform: 'translateY(4px) scale(.985)'}, {transform: 'none'}],
      {duration: 220});
    burst(els.canvas);
    els.caption.textContent = captions[2];
    await sleep(1600);
    await els.screen.animate([{opacity: 1}, {opacity: 0}], {duration: 300}).finished;
    els.screen.hidden = true;
    done();
  }

  // Dopo l'invio la stella dell'albero si accende (se c'è: la scena nuova non ce l'ha).
  function starFlash(){
    if(reduced) return;
    const star = document.querySelector('.star');
    if(!star) return;
    star.classList.add('flash');
    setTimeout(() => star.classList.remove('flash'), 1300);
  }

  function popIn(el){
    if(reduced || !el.animate) return;
    el.animate(
      [{transform: 'rotate(-6deg) scale(2.2)', opacity: 0}, {transform: 'rotate(-6deg) scale(1)', opacity: 1}],
      {duration: 320, easing: 'cubic-bezier(.5,0,.6,1.4)'});
  }

  // ---- Pista dell'avanzamento: il mini T-rex cammina da una tappa all'altra --------------------
  // 23 righe (non 20): 3 in più in cima, perché il saltello (-3) e il rimbalzo non taglino il pompon del cappello
  const TRACK_ROWS = 23, GIFT_COLS = 11, DINO_COLS = 16, DINO_Y = 3;
  const WALK_PX_S = 40, WALK_FRAME_MS = 120, HOP_MS = 300, HOP_PEAK = 3, REACT_MS = 1000;
  const tr = {cvs: null, ctx: null, s: 2, cols: 0, index: 0, total: 1, x: 0, tx: 0, flip: false,
              walking: false, hopAt: -1, reactPose: null, reactAt: 0, pending: null,
              raf: 0, last: 0, walkT: 0};

  function trackLayout(){
    const cvs = tr.cvs;
    if(!cvs) return false;
    const host = cvs.parentElement, cs = getComputedStyle(host);
    const inner = host.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    if(!(inner > 0)) return false;
    tr.s = window.innerWidth < 600 ? 2 : 3;
    const cols = Math.max(DINO_COLS + GIFT_COLS + 8, Math.floor(inner / tr.s));
    if(cols === tr.cols && cvs.height === TRACK_ROWS) return true;
    tr.cols = cols;
    cvs.width = cols;
    cvs.height = TRACK_ROWS;
    cvs.style.width = cols * tr.s + 'px';
    cvs.style.height = TRACK_ROWS * tr.s + 'px';
    return true;
  }
  const trackStops = () => PixelEngine.progressStops(tr.total, tr.cols - GIFT_COLS, DINO_COLS);

  function trackDraw(now){
    const ctx = tr.ctx, P = PixelSprites, E = PixelEngine;
    ctx.clearRect(0, 0, tr.cols, TRACK_ROWS);
    // sentiero tratteggiato (2 acceso, 2 spento) fino al regalo
    ctx.fillStyle = P.PAL.b;
    for(let x = 2; x < tr.cols - GIFT_COLS; x += 4) ctx.fillRect(x, 19, 2, 1);
    // tappe: quelle già raggiunte sono oro, le altre color sentiero
    const stops = trackStops();
    stops.forEach((sx, i) => {
      ctx.fillStyle = i <= tr.index ? P.PAL.Y : P.PAL.b;
      ctx.fillRect(sx + 7, 20, 2, 2);
    });
    E.drawSprite(ctx, P.GIFT, tr.cols - GIFT_COLS + 1, 10);
    // posa e scarto verticale
    let pose = P.MINI_TREX_WALK1, dy = 0;
    if(tr.walking){
      pose = Math.floor(tr.walkT / WALK_FRAME_MS) % 2 ? P.MINI_TREX_WALK2 : P.MINI_TREX_WALK1;
    }else if(tr.hopAt >= 0){
      pose = P.MINI_TREX_HOP;
      dy = -Math.round(HOP_PEAK * Math.sin(Math.PI * Math.min(1, (now - tr.hopAt) / HOP_MS)));
    }else if(tr.reactPose){
      pose = tr.reactPose === 'si' ? P.MINI_TREX_CHEER : P.MINI_TREX_SAD;
      if(tr.reactPose === 'si' && !reduced) dy = -(Math.floor((now - tr.reactAt) / 150) % 2) * 2;
    }
    E.drawSprite(ctx, pose, Math.round(tr.x), DINO_Y + dy, {flip: tr.flip});
  }

  function trackBusy(now){
    return tr.walking || tr.hopAt >= 0 || (tr.reactPose && now - tr.reactAt < REACT_MS);
  }

  function trackTick(now){
    tr.raf = 0;
    if(document.hidden) return;
    const dt = Math.min(50, now - tr.last);
    tr.last = now;
    if(tr.walking){
      tr.walkT += dt;
      const step = WALK_PX_S * dt / 1000;
      if(Math.abs(tr.tx - tr.x) <= step){
        tr.x = tr.tx; tr.walking = false; tr.hopAt = now;
      }else tr.x += tr.tx > tr.x ? step : -step;
    }else if(tr.hopAt >= 0 && now - tr.hopAt >= HOP_MS){
      tr.hopAt = -1;
    }
    if(!tr.walking && tr.hopAt < 0){
      if(tr.pending){ const a = tr.pending; tr.pending = null; startReaction(a, now); }
      if(tr.reactPose && now - tr.reactAt >= REACT_MS) tr.reactPose = null;
    }
    trackDraw(now);
    if(trackBusy(now) || tr.pending) trackRun();
  }
  function trackRun(){
    if(tr.raf || document.hidden || reduced) return;
    tr.last = performance.now();
    tr.raf = requestAnimationFrame(trackTick);
  }

  function startReaction(answer, now){
    if(answer !== 'si' && answer !== 'no') return;
    tr.reactPose = answer;
    tr.reactAt = now;
    if(reduced){
      trackDraw(now);
      setTimeout(() => { tr.reactPose = null; trackDraw(performance.now()); }, REACT_MS);
    }else trackRun();
  }

  function progress(index, total, direction){
    if(!tr.cvs){
      tr.cvs = $('progressCanvas');
      if(!tr.cvs) return;
      tr.ctx = tr.cvs.getContext('2d');
      window.addEventListener('resize', () => {
        if(!trackLayout()) return;
        tr.x = tr.tx = trackStops()[tr.index];
        trackDraw(performance.now());
      });
      document.addEventListener('visibilitychange', () => {
        if(document.hidden) return;
        const now = performance.now();
        if(tr.reactPose && now - tr.reactAt >= REACT_MS) tr.reactPose = null;
        trackDraw(now);
        if(trackBusy(now) || tr.pending) trackRun();
      });
      tr.first = true;
    }
    if(!trackLayout()) return;
    tr.index = index;
    tr.total = total;
    const target = trackStops()[index];
    const first = tr.first;
    tr.first = false;
    tr.tx = target;
    if(!first && !reduced && tr.walking && direction === 0){ tr.flip = target < tr.x; return; }   // ridisegno senza cambio di passo: la camminata prosegue
    if(first || reduced || direction === 0 || target === Math.round(tr.x)){
      tr.x = target; tr.walking = false; tr.hopAt = -1;
      if(tr.pending){ const a = tr.pending; tr.pending = null; startReaction(a, performance.now()); }
      trackDraw(performance.now());
      return;
    }
    tr.flip = target < tr.x;
    tr.walking = true; tr.walkT = 0; tr.hopAt = -1;
    trackRun();
  }

  function react(answer){
    if(!tr.cvs) return;
    tr.pending = null;   // l'ultima risposta vince, anche se è 'forse'
    if(answer !== 'si' && answer !== 'no') return;
    const now = performance.now();
    if(tr.walking || tr.hopAt >= 0){ tr.pending = answer; return; }
    startReaction(answer, now);
  }

  document.documentElement.classList.add('js');   // per ultima: se il modulo non si valuta, il modulo semplice resta visibile
  return {startIntro, stepSwap, reveal, finale, popIn, starFlash, progress, react, reduced};
})();
