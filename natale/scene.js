// Scena in pixel art (intro, transizione, sfondo del modulo) e animazioni del modulo.
// Nessuna dipendenza esterna. Con "riduci movimento" attivo nel sistema, tutto resta fermo.
const Scene = (() => {
  // Interruttori di sviluppo: solo su localhost. ?ridotto=1 forza "riduci movimento";
  // window.__frames conta i fotogrammi disegnati dal ciclo della scena.
  const DEV = ['localhost', '127.0.0.1'].indexOf(location.hostname) !== -1;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    || (DEV && new URLSearchParams(location.search).get('ridotto') === '1');
  if(DEV) window.__frames = 0;
  if(reduced) document.documentElement.classList.add('reduced');
  const $ = id => document.getElementById(id);

  const DIM = .45;          // velo scuro dietro il modulo
  const FRAME_MS = 83;      // ~12 fotogrammi al secondo
  const LEAVE_MS = 500;     // uscita dei dinosauri
  const SHEET_DELAY = 250, SHEET_MS = 550;   // il foglio sale: 250 + 550 = 800 ms in tutto
  const TREX_W = Math.max.apply(null, PixelSprites.TREX.map(r => r.length));   // larghezza del T-rex, dalla sprite

  // Il canvas della scena è uno solo: lo prepara startIntro, lo usano intro, modulo e finale.
  // `override`, se impostato, disegna al posto del disegno dell'intro (è il finale a usarlo).
  const stage = {ctx: null, canvas: null, view: () => null, t0: 0, override: null, redraw: () => {}};

  // T-rex (con un braccio a scelta) e brontosauro, a coordinate di composizione + (ox, oy).
  // o: {dxT, dxB} scarti orizzontali (uscita), arm: 'point' | 'wave' | 'stamp', stampDy,
  //    stretch (collo allungato), still (T-rex senza saltello).
  function drawDinos(ctx, view, t, o){
    const P = PixelSprites, R = PixelRoom, E = PixelEngine;
    const tx = view.ox + R.SPOTS.trex.x + (o.dxT || 0), ty = view.oy + R.SPOTS.trex.y;
    const bx = view.ox + R.SPOTS.bronto.x + (o.dxB || 0), by = view.oy + R.SPOTS.bronto.y;
    const bob = reduced || o.still ? 0 : Math.floor(t / 600) % 2;
    const nod = reduced ? 0 : Math.floor(t / 350) % 2;
    const wag = reduced ? 0 : Math.floor(t / 260) % 2;
    if(o.stretch){
      const off = P.BRONTO_STRETCH_OFFSET;
      E.drawSprite(ctx, P.BRONTO_STRETCH, bx + off.x, by + off.y, {dy: (c, r) => c >= 42 && r >= 27 ? -wag : 0});
    }else{
      E.drawSprite(ctx, P.BRONTO, bx, by, {dy: (c, r) => r < 13 ? nod : (c >= 31 && r >= 27 ? -wag : 0)});
    }
    E.drawSprite(ctx, P.TREX, tx, ty, {dy: (c, r) => r < 31 ? -bob : 0});
    if(o.arm === 'stamp') E.drawSprite(ctx, P.TREX_STAMP, tx + 28, ty + 21 - bob + (o.stampDy || 0));
    else if(o.arm === 'wave') E.drawSprite(ctx, Math.floor(t / 200) % 2 ? P.TREX_ARM_WAVE2 : P.TREX_ARM_WAVE1, tx + 28, ty + 17 - bob);
    else E.drawSprite(ctx, P.TREX_ARM_POINT, tx + 28, ty + 21 - bob);
  }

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
      if(page.classList.contains('is-end')) page.style.setProperty('--end-y', endY(view) + 'px');
      const fin = $('finale');
      if(fin){
        fin.style.setProperty('--s', view.scale + 'px');
        fin.style.setProperty('--comp-x', (left + view.ox * view.scale) + 'px');
        fin.style.setProperty('--comp-y', (top + view.oy * view.scale) + 'px');
      }
    }

    function dinos(t, slideT){
      const tx = view.ox + R.SPOTS.trex.x, bx = view.ox + R.SPOTS.bronto.x;
      let dxT = 0, dxB = 0;
      if(slideT > 0){
        const k = Math.min(1, slideT / LEAVE_MS), e = k * k;
        dxT = -Math.round(e * (tx + TREX_W + 2));
        dxB = Math.round(e * (view.cols - bx + 2));
      }
      const point = reduced || (t % 4600) >= 3000;
      drawDinos(ctx, view, t, {dxT: dxT, dxB: dxB, arm: point ? 'point' : 'wave'});
    }

    function render(now){
      if(stage.override){ stage.override(now); return; }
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
      if(now - lastDraw >= FRAME_MS){ lastDraw = now; if(DEV) window.__frames++; render(now); }
      // dietro il modulo la stanza sta ferma: si ridisegna solo su richiesta (resize, redraw)
      if(mode === 'dim' && !stage.override) return;
      if(!raf) raf = requestAnimationFrame(tick);   // un ridisegno richiesto dentro il fotogramma può aver già riavviato il ciclo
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

    stage.ctx = ctx; stage.canvas = canvas; stage.t0 = t0;
    stage.view = () => view;
    stage.redraw = () => { lastDraw = -1e9; render(performance.now()); run(); };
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

  // ---- Finale: il biglietto entra nella busta, la ceralacca, l'imbucata nella cassetta ------------
  // Disegna sul canvas della scena (modo 'finale'); la logica del tempo è in FinaleFlow.
  const FIN = {sealMs: 2400, postMs: 1800, reopenMs: 900};
  const ENV = {x: 34, y: 120};            // busta, in coordinate di composizione (angolo in alto a sinistra)
  const MB_H = 28, MB_RISE = 6;           // altezza della cassetta e quanto sale dal pavimento
  const ease = k => k * k * (3 - 2 * k);
  let sheetToken = 0, deskAnim = null;

  // Stato finale: l'esito sta SOTTO la scena. --end-y = y (in px, nella finestra) della riga 142 della composizione.
  function endY(view){
    const top = (window.innerHeight - view.rows * view.scale) / 2;
    return Math.max(0, Math.round(top + (view.oy + 142) * view.scale));
  }
  function enterEnd(){
    const page = $('page'), view = stage.view();
    if(view) page.style.setProperty('--end-y', endY(view) + 'px');
    page.classList.add('is-end');
    window.scrollTo(0, 0);
  }

  // Il foglio del modulo scende fuori vista (inverso dell'intro) e torna su.
  function sheetOut(){
    const page = $('page'), desk = page.querySelector('.desk'), token = ++sheetToken;
    page.inert = true;
    if(deskAnim){ deskAnim.cancel(); deskAnim = null; }
    if(reduced || !desk || !desk.animate){ page.classList.add('away'); return; }
    deskAnim = desk.animate(
      [{transform: 'none', opacity: 1}, {transform: 'translateY(60vh)', opacity: 0}],
      {duration: 300, easing: 'ease-in', fill: 'forwards'});
    deskAnim.finished.then(() => { if(token === sheetToken) page.classList.add('away'); }, () => {});
  }
  // Torna subito, in modo sincrono, allo stato del modulo (idempotente): serve a fail() e alla rete di sicurezza.
  let abortFinale = null;
  function restoreForm(){
    const page = $('page'), fin = $('finale');
    sheetToken++;
    if(deskAnim){ deskAnim.cancel(); deskAnim = null; }
    if(abortFinale){ abortFinale(); abortFinale = null; }
    stage.override = null;
    if(stage.canvas) stage.canvas.classList.add('blur');
    if(fin) fin.hidden = true;
    if(page){ page.classList.remove('away', 'is-end'); page.inert = false; }
    if(stage.ctx) stage.redraw();
  }
  function sheetIn(mode){
    const page = $('page'), desk = page.querySelector('.desk');
    sheetToken++;
    if(deskAnim){ deskAnim.cancel(); deskAnim = null; }
    if(mode === 'end') enterEnd();
    page.classList.remove('away');
    page.inert = false;
    if(!reduced && desk && desk.animate){
      desk.animate(
        [{transform: 'translateY(60vh)', opacity: 0}, {transform: 'none', opacity: 1}],
        {duration: SHEET_MS, easing: 'cubic-bezier(.2,.7,.2,1)'});
    }
  }

  // Disegna una parte dello sprite entro una finestra (clip rettangolare, coordinate del canvas).
  function clipped(ctx, x0, y0, x1, y1, fn){
    ctx.save();
    ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
    fn();
    ctx.restore();
  }

  function drawMailbox(ctx, view, rise){
    const R = PixelRoom, mx = view.ox + R.SPOTS.mailbox.x, my = view.oy + R.SPOTS.mailbox.y;
    clipped(ctx, 0, 0, view.cols, my + MB_H, () => PixelEngine.drawSprite(ctx, PixelSprites.MAILBOX, mx, my + rise));
  }

  // Busta chiusa, con o senza ceralacca, alla posizione (x, y) del suo angolo.
  function drawSealedEnvelope(ctx, x, y, withSeal){
    const P = PixelSprites, E = PixelEngine;
    E.drawSprite(ctx, P.ENVELOPE_SEALED, x, y);
    if(withSeal) E.drawSprite(ctx, P.SEAL, x + 5, y + 3);
  }

  // Foglio che scende nella busta aperta: step 0..4 (biglietto intero, piegato, piegato a metà, e due discese).
  const LETTER_STEPS = [['LETTER', -17], ['LETTER_FOLD1', -11], ['LETTER_FOLD2', -8], ['LETTER_FOLD2', -2], ['LETTER_FOLD2', 3]];
  function drawOpenEnvelope(ctx, view, step){
    const P = PixelSprites, E = PixelEngine, ex = view.ox + ENV.x, ey = view.oy + ENV.y;
    E.drawSprite(ctx, P.ENVELOPE_OPEN, ex, ey);
    const [name, dy] = LETTER_STEPS[Math.max(0, Math.min(4, step))];
    // il fronte della busta (riga 5) copre ciò che è già dentro
    clipped(ctx, 0, 0, view.cols, ey + 5, () => E.drawSprite(ctx, P[name], ex + 1, ey + dy));
  }

  // Busta stretta nella bocca del brontosauro, a metà strada tra la sua posizione e la fessura.
  function mouthPos(view){
    const P = PixelSprites, R = PixelRoom, m = P.BRONTO_STRETCH_MOUTH, o = P.BRONTO_STRETCH_OFFSET;
    return {x: view.ox + R.SPOTS.bronto.x + o.x + m.x - 13, y: view.oy + R.SPOTS.bronto.y + o.y + m.y - 3};
  }

  // Disegno della scena del finale per la fase `ph` (progresso p), sopra la stanza già disegnata.
  function drawFinaleScene(ctx, view, t, ph, p){
    const P = PixelSprites, E = PixelEngine, R = PixelRoom;
    const ex = view.ox + ENV.x, ey = view.oy + ENV.y;
    let arm = 'point', stampDy = 0, stretch = false, still = false;
    let travel = null;   // busta in volo (si disegna sopra i dinosauri)

    if(ph === 'sealing'){
      if(p < .6){
        drawOpenEnvelope(ctx, view, Math.min(4, Math.floor(p / .6 * 5)));
      }else{
        const q = (p - .6) / .4;
        drawSealedEnvelope(ctx, ex, ey + 2, q >= .5);
        arm = 'stamp'; still = true;
        stampDy = (q >= .3 && q < .5) ? 0 : -3;
      }
    }else if(ph === 'waiting'){
      drawSealedEnvelope(ctx, ex, ey + 2, true);
    }else if(ph === 'posting'){
      const k = Math.min(1, p / .2);
      drawMailbox(ctx, view, Math.round((1 - ease(k)) * MB_RISE));
      const to = mouthPos(view);
      if(p < .2){
        drawSealedEnvelope(ctx, ex, ey + 2, true);
      }else if(p < .8){
        stretch = true;
        const u = ease((p - .2) / .6);
        travel = {x: Math.round(ex + (to.x - ex) * u), y: Math.round(ey + 2 + (to.y - ey - 2) * u - Math.sin(Math.PI * u) * 6), h: 10};
      }else{
        arm = 'wave';
        if(p < .9){
          const kk = (p - .8) / .1, n = Math.max(1, Math.round(10 * (1 - kk)));
          travel = {x: to.x, y: view.oy + R.SPOTS.mailbox.y + 14 - Math.floor(n / 2), h: n};
        }
      }
    }else if(ph === 'reopening'){
      drawOpenEnvelope(ctx, view, Math.max(0, 4 - Math.floor(p * 5)));
    }

    drawDinos(ctx, view, t, {arm: arm, stampDy: stampDy, stretch: stretch, still: still});

    if(travel){
      // busta in volo: se è "infilata" nella fessura, le righe si schiacciano
      const rows = P.ENVELOPE_SEALED, n = travel.h;
      const sub = n >= 10 ? rows : Array.from({length: n}, (_, i) => rows[Math.floor(i * 10 / n)]);
      E.drawSprite(ctx, sub, travel.x, travel.y);
      if(n >= 10) E.drawSprite(ctx, P.SEAL, travel.x + 5, travel.y + 3);
    }
    // scintilla sulla cassetta quando la busta è dentro
    if(ph === 'posting' && p >= .88 && p < .97){
      const mx = view.ox + R.SPOTS.mailbox.x + 7, my = view.oy + R.SPOTS.mailbox.y - 3;
      ctx.fillStyle = P.PAL.Y;
      ctx.fillRect(mx, my - 2, 1, 5); ctx.fillRect(mx - 2, my, 5, 1);
      ctx.fillStyle = P.PAL.W; ctx.fillRect(mx, my, 1, 1);
    }
  }

  // Scena finale a riposo: i dinosauri salutano accanto alla cassetta con la busta dentro.
  function drawEndScene(ctx, view, t){
    drawMailbox(ctx, view, 0);
    drawDinos(ctx, view, t, {arm: 'wave'});
  }

  const END_DIM = .2;
  const noop = () => {};

  function beginFinale(opts){
    const o = opts || {};
    const captions = o.captions || ['', '', ''];
    const el = $('finale'), cap = $('finaleCaption'), skip = $('finaleSkip');
    const ctx = stage.ctx, canvas = stage.canvas, R = PixelRoom;
    const endFrame = now => {
      const view = stage.view();
      R.draw(ctx, reduced ? 0 : now - stage.t0, view, {dim: END_DIM});
      drawEndScene(ctx, view, reduced ? 0 : now - stage.t0);
    };

    // Senza scena (o con "riduci movimento"): niente sequenza.
    if(!ctx || reduced || !el || typeof FinaleFlow === 'undefined'){
      return {
        succeed(outcome, onDone){
          if(ctx){ canvas.classList.remove('blur'); stage.override = endFrame; stage.redraw(); enterEnd(); }
          onDone();
        },
        fail(){ return Promise.resolve(); }
      };
    }

    const flow = FinaleFlow.create(FIN);
    flow.start(performance.now());
    let doneCb = null, closedCb = null, lastCap = null, finished = false;
    canvas.classList.remove('blur');
    el.hidden = false;
    sheetOut();

    function setCaption(text){
      if(text === lastCap) return;
      lastCap = text;
      cap.textContent = text;
    }
    function leave(){
      finished = true;
      el.hidden = true;
      skip.onclick = null;
    }

    function frame(now){
      if(finished) return;
      const view = stage.view(), t = now - stage.t0;
      const ph = flow.phase(now), p = flow.progress(now);
      if(ph === 'done'){
        // la scena resta com'è, a riposo; il foglio con l'esito risale
        leave();
        stage.override = endFrame;
        endFrame(now);
        sheetIn('end');
        if(doneCb) doneCb();
        return;
      }
      if(ph === 'closed'){
        leave();
        restoreForm();
        sheetIn();
        if(closedCb) closedCb();
        return;
      }
      R.draw(ctx, t, view, {dim: ph === 'reopening' ? DIM * p : 0});
      drawFinaleScene(ctx, view, t, ph, p);
      if(ph === 'reopening'){ skip.hidden = true; setCaption(''); }
      else if(ph === 'posting') setCaption(captions[2]);
      else setCaption(ph === 'sealing' && p < .6 ? captions[0] : captions[1]);
    }

    stage.override = frame;
    abortFinale = leave;
    skip.onclick = () => flow.skip(performance.now());
    skip.hidden = false;
    setCaption(captions[0]);
    stage.redraw();
    skip.focus({preventScroll: true});   // il modulo è inert: il focus passa a "Salta"

    return {
      succeed(outcome, onDone){
        doneCb = onDone || noop;
        flow.resolve(outcome === 'caveat' ? 'caveat' : 'ok', performance.now());
      },
      fail(){
        return new Promise(resolve => {
          closedCb = resolve;
          skip.hidden = true;
          flow.resolve('fail', performance.now());
        });
      }
    };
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
  return {startIntro, stepSwap, reveal, beginFinale, restoreForm, progress, react, reduced};
})();
