/* Copyright by - @asbhaibsr · ASB Games v89 — Seventh Gun ko Free Fire jaisa maza.
   - Tedha (landscape) khel: land89.js
   - Asad ke apne button icon (Camera War wala atlas /brand/cw2_ui.webp): Fire, Nishana, Bandook badlo, Ruko, Ghumao
   - Bayen haath ka doosra Fire button, neeche ke 7 khane tap = bandook badlo
   - Nishana (zoom), halka aim-assist (sirf touch par, goli chalate waqt), hit / kill nishaan, kill streak patti, vibration
   - Map ka beej (seed): chhota naksha preview + kamre/dushman ginti + "Aaj ka map" (sab ke liye ek jaisa) */
import { setPlaying, wide, isRot, rotPref, setRotPref, apply as applyRot } from './land89.js';
import { generateMap, mapStats } from '../sim/mapgen.js';
import { isSolidCell } from '../sim/physics.js';
import { hudPanelLayout } from '../ui/hud.js';
import { CELL } from '../sim/types.js';

const ATLAS = '/brand/cw2_ui.webp?v=1';
const UI = { b_fire: [666, 0, 128, 127], b_aim: [796, 0, 128, 127], b_pause: [260, 130, 128, 127], b_swap: [0, 259, 128, 126], b_flip: [390, 259, 128, 126], tb_skull: [0, 501, 112, 104] };
const PLAY = { playing: 1, paused: 1, map: 1, dead: 1 };
const vib = (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
const $ = (s, r = document) => r.querySelector(s);
function mk(tag, id, cls, html) { const e = document.createElement(tag); if (id) e.id = id; if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }
function imp(el, k, v) { el.style.setProperty(k, v, 'important'); }
function spr(el, name, size) {
    const f = UI[name]; if (!el || !f) return;
    const k = size / f[2];
    imp(el, 'width', size + 'px'); imp(el, 'height', size + 'px');
    imp(el, 'background-image', `url(${ATLAS})`); imp(el, 'background-size', `${1024 * k}px ${685 * k}px`);
    imp(el, 'background-position', `-${f[0] * k}px -${f[1] * k}px`); imp(el, 'background-color', 'transparent');
    imp(el, 'border', '0'); imp(el, 'border-radius', '50%'); imp(el, 'box-shadow', '0 6px 16px rgba(0,0,0,.45)');
}
function sprBox(el, name, h) { const f = UI[name]; const k = h / f[3]; el.style.cssText += `;width:${f[2] * k}px;height:${h}px;background:url(${ATLAS}) -${f[0] * k}px -${f[1] * k}px/${1024 * k}px ${685 * k}px no-repeat`; }

const CSS = `
#touch-ui .tbtn{touch-action:none;-webkit-tap-highlight-color:transparent}
#touch-ui .tbtn.on{filter:drop-shadow(0 0 10px #ffd24a)}
#btn-swap,#btn-aim{font-size:0!important;color:transparent!important}
#btn-pause,#btn-rot{position:absolute;top:calc(56px + var(--safe-top));pointer-events:auto}
#btn-pause{left:calc(12px + var(--safe-left))}#btn-rot{left:calc(66px + var(--safe-left))}
#btn-fire2{position:absolute;display:none;pointer-events:auto}
html.sgP #touch-ui,html.sgP #kc89{visibility:hidden}
html.sgL #touch-ui .touch-buttons{display:block;position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none}
html.sgL #touch-ui .touch-buttons .tbtn{position:absolute;pointer-events:auto}
html.sgL #btn-fire{right:calc(28px + var(--safe-right));bottom:86px}
html.sgL #btn-swap{right:calc(144px + var(--safe-right));bottom:80px}
html.sgL #btn-aim{right:calc(138px + var(--safe-right));bottom:152px}
html.sgL #btn-use{right:calc(40px + var(--safe-right));bottom:200px;width:58px!important;height:58px!important}
html.sgL #btn-map{right:calc(var(--mm89,154px) + var(--safe-right));top:calc(12px + var(--safe-top));width:46px!important;height:46px!important}
html.sgL #btn-pause{left:auto;right:calc(var(--mm89,154px) + 54px + var(--safe-right));top:calc(12px + var(--safe-top))}
html.sgL #btn-rot{left:auto;right:calc(var(--mm89,154px) + 108px + var(--safe-right));top:calc(12px + var(--safe-top))}
html.sgL #btn-fire2{display:block;left:calc(26px + var(--safe-left));top:30%}
#sl89{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none}
#sl89 b{position:absolute;pointer-events:auto;border-radius:6px;touch-action:none}
#sl89 b:active{background:rgba(255,210,74,.18)}
#hm89{position:fixed;left:50%;top:50%;width:34px;height:34px;margin:-17px 0 0 -17px;z-index:7;pointer-events:none;opacity:0}
#hm89 i{position:absolute;left:50%;top:50%;width:11px;height:3px;margin:-1.5px 0 0 -5.5px;background:#fff;border-radius:2px;box-shadow:0 0 4px rgba(0,0,0,.8)}
#hm89 i:nth-child(1){transform:rotate(45deg) translateX(-12px)}#hm89 i:nth-child(2){transform:rotate(135deg) translateX(-12px)}
#hm89 i:nth-child(3){transform:rotate(225deg) translateX(-12px)}#hm89 i:nth-child(4){transform:rotate(315deg) translateX(-12px)}
#hm89.hit{animation:hm89 .18s ease-out}#hm89.kill{animation:hm89k .42s ease-out}#hm89.kill i{background:#ff3b3b;width:14px}
@keyframes hm89{0%{opacity:1;transform:scale(1.25)}100%{opacity:0;transform:scale(.9)}}
@keyframes hm89k{0%{opacity:1;transform:scale(1.6) rotate(0)}60%{opacity:1}100%{opacity:0;transform:scale(1) rotate(8deg)}}
#kb89{position:fixed;left:50%;top:22%;z-index:8;pointer-events:none;display:flex;align-items:center;gap:10px;transform:translateX(-50%);opacity:0;
  padding:6px 22px 6px 10px;font:900 22px/1 system-ui,sans-serif;letter-spacing:.04em;color:#fff;text-shadow:0 2px 0 #7a0c0c,0 0 14px rgba(255,60,60,.7);
  background:linear-gradient(90deg,rgba(150,10,20,0),rgba(190,20,30,.85) 18%,rgba(190,20,30,.85) 82%,rgba(150,10,20,0));clip-path:polygon(4% 0,100% 0,96% 100%,0 100%)}
#kb89.on{animation:kb89 1.25s cubic-bezier(.2,1.4,.4,1) forwards}#kb89 small{display:block;font-size:11px;letter-spacing:.2em;opacity:.85;margin-top:3px}
@keyframes kb89{0%{opacity:0;transform:translateX(-50%) scale(2.2)}14%{opacity:1;transform:translateX(-50%) scale(1)}80%{opacity:1}100%{opacity:0;transform:translateX(-50%) translateY(-14px)}}
#kc89{position:fixed;left:50%;top:calc(10px + var(--safe-top));transform:translateX(-50%);z-index:7;pointer-events:none;display:none;align-items:center;gap:6px;
  padding:3px 12px 3px 6px;border-radius:14px;background:rgba(0,0,0,.45);font:800 15px system-ui,sans-serif;color:#fff}
#kc89.on{display:flex}#kc89.bump{animation:kc89 .35s}@keyframes kc89{50%{transform:translateX(-50%) scale(1.3)}}
#sc89{position:fixed;inset:0;z-index:4;pointer-events:none;opacity:0;transition:opacity .15s;
  background:radial-gradient(circle at 50% 50%,transparent 0,transparent 34%,rgba(0,0,0,.55) 52%,rgba(0,0,0,.85) 70%)}
#sc89.on{opacity:1}
#seed89{display:flex;gap:12px;align-items:stretch;padding:10px;border:1px solid #4a5044;border-radius:10px;background:rgba(0,0,0,.25)}
#seed89 canvas{width:92px;height:92px;flex:none;border-radius:8px;border:2px solid #565b50;image-rendering:pixelated;background:#0b0c0a}
#seed89 canvas.flip{animation:sd89 .45s ease-out}@keyframes sd89{0%{transform:rotateY(90deg) scale(.8)}100%{transform:none}}
#seed89 .sd{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
#seed89 .sd>b{font:700 11px system-ui,sans-serif;letter-spacing:.12em;color:#9aa08e}
#seed89 .sr{display:flex;gap:6px;min-width:0}#seed89 #seed-input{flex:1 1 0;min-width:0;width:0}
#title-screen .panel{max-width:calc(100vw - 16px)}#seed89{min-width:0}
#seed89 #seed-random{display:flex;align-items:center;gap:4px;padding:0 10px}
#seed89 #seed-random img,#seed89 .dy img{width:18px;height:18px}
#seed89 .st{font:12px system-ui,sans-serif;color:#c8c4a8}
#seed89 .dy{align-self:flex-start;display:flex;align-items:center;gap:6px;font:700 12px system-ui,sans-serif;padding:5px 10px}
#start-btn::before,#maplog-btn::before,#campaign-btn::before,#editor-btn::before{content:"";display:inline-block;width:22px;height:22px;margin-right:8px;vertical-align:-5px;background:center/contain no-repeat}
#start-btn::before{background-image:url(/icons/l_fire.webp?v=6)}#maplog-btn::before{background-image:url(/icons/e_scroll.webp?v=6)}
#campaign-btn::before{background-image:url(/icons/e_trophy.webp?v=6)}#editor-btn::before{background-image:url(/icons/l_gear.webp?v=6)}
`;

export function init89(game) {
    try { run(game); } catch (e) { try { console.error('[sg89]', e); } catch (x) {} }
}

function run(game) {
    const st = mk('style'); st.textContent = CSS; document.head.appendChild(st);
    const touch = $('#touch-ui'), grid = touch && $('.touch-buttons', touch);
    const input = game.input;
    /* ---------- buttons ---------- */
    let aim = false, fire2 = null, rotB = null, slots = null;
    if (touch && grid) {
        const swap = mk('button', 'btn-swap', 'tbtn', 'SWAP'), aimB = mk('button', 'btn-aim', 'tbtn', 'AIM');
        grid.insertBefore(swap, $('#btn-fire', grid)); grid.insertBefore(aimB, $('#btn-fire', grid));
        const pause = $('#btn-pause', grid); if (pause) touch.appendChild(pause);
        rotB = mk('button', 'btn-rot', 'tbtn', 'ROT'); touch.appendChild(rotB);
        fire2 = mk('button', 'btn-fire2', 'tbtn', 'FIRE'); touch.appendChild(fire2);
        slots = mk('div', 'sl89'); touch.appendChild(slots);
        const tap = (el, fn) => el.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); fn(e); }, { passive: false });
        tap(swap, () => { input.state.wheel += 1; vib(8); });
        tap(aimB, () => setAim(!aim));
        tap(rotB, () => { setRotPref(!rotPref()); setPlaying(true, input.isTouch); layout(); vib(8); toast(rotPref() ? 'Tedha khel: chalu' : 'Tedha khel: band'); });
        fire2.addEventListener('touchstart', (e) => { e.preventDefault(); input.setFire(true); }, { passive: false });
        const up = (e) => { e.preventDefault(); input.setFire(false); };
        fire2.addEventListener('touchend', up, { passive: false }); fire2.addEventListener('touchcancel', up);
        for (let i = 1; i <= 7; i++) {
            const b = mk('b'); b.dataset.g = i; slots.appendChild(b);
            tap(b, () => {
                const p = game.sim && game.sim.player; if (!p) return;
                if (p.owned[i]) { input.state.gunSwitch = i; vib(8); } else toast(`Bandook ${i} abhi nahi mili — naksha dhoondo`);
            });
        }
    }
    function toast(t) { try { game.hud.showMessage(t); } catch (e) {} }
    /* ---------- nishana (zoom) ---------- */
    const scope = mk('div', 'sc89'); document.body.appendChild(scope);
    const R = game.renderer, rr = R.resize.bind(R);
    R.resize = () => { rr(); if (aim) zoom(); };
    function zoom() { const c = R.camera; c.fov = c.fov * 0.6; c.updateProjectionMatrix(); }
    function setAim(on) {
        if (on === aim) return; aim = on;
        rr(); if (aim) zoom();
        input.sensitivity = (game.settings.sensitivity || 1) * (aim ? 0.55 : 1);
        scope.classList.toggle('on', aim);
        const b = $('#btn-aim'); if (b) b.classList.toggle('on', aim);
        if (on) vib(10);
    }
    /* ---------- hit / kill nishaan + streak ---------- */
    const hm = mk('div', 'hm89', '', '<i></i><i></i><i></i><i></i>'); document.body.appendChild(hm);
    const kb = mk('div', 'kb89'); document.body.appendChild(kb);
    const kc = mk('div', 'kc89'); const kcI = mk('span'); sprBox(kcI, 'tb_skull', 22); const kcN = mk('span'); kc.append(kcI, kcN); document.body.appendChild(kc);
    let lastKill = -1e9, streak = 0, kills = 0;
    const NAMES = ['', 'KILL', 'DOUBLE KILL!', 'TRIPLE KILL!', 'ZABARDAST! ×4', 'SHANDAAR! ×5'];
    function mark(kill) { hm.className = ''; void hm.offsetWidth; hm.className = kill ? 'kill' : 'hit'; }
    function killFx() {
        const now = performance.now(); streak = now - lastKill < 4000 ? streak + 1 : 1; lastKill = now;
        kills = (game.sim && game.sim.killCount) || kills + 1; kcN.textContent = String(kills); kc.classList.remove('bump'); void kc.offsetWidth; kc.classList.add('bump');
        kb.innerHTML = ''; const sk = mk('span'); sprBox(sk, 'tb_skull', 34);
        const t = mk('div', '', '', `${NAMES[Math.min(streak, 5)] || 'SHANDAAR! ×' + streak}<small>${kills} KILLS</small>`);
        if (streak > 5) t.firstChild.textContent = 'SHANDAAR! ×' + streak;
        kb.append(sk, t); kb.classList.remove('on'); void kb.offsetWidth; kb.classList.add('on');
        vib(streak > 1 ? [20, 40, 30] : 22);
    }
    const he = game.handleEvent.bind(game);
    game.handleEvent = (e) => {
        he(e);
        try {
            if (e.t === 'hitEnemy') { mark(e.killed); if (e.killed) killFx(); else vib(6); }
            else if (e.t === 'playerHurt') vib(35);
        } catch (x) {}
    };
    /* ---------- aim assist (touch, goli chalate / nishana lagate waqt) ---------- */
    function los(sim, x0, z0, x1, z1) {
        const d = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.ceil(d / 0.6));
        for (let i = 1; i < n; i++) {
            const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n;
            if (isSolidCell(sim, Math.floor(x / CELL), Math.floor(z / CELL), 'visual')) return false;
        }
        return true;
    }
    function assist() {
        const sim = game.sim;
        if (!sim || game.phase !== 'playing' || !input.isTouch || !input.onLook) return;
        if (!input.state.fire && !aim) return;
        const p = sim.player, yaw = R.camera.rotation.y;
        let best = null, bd = 9;
        for (const e of sim.enemies) {
            if (e.dead) continue;
            const dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz);
            if (d < 0.6 || d > 32) continue;
            let df = Math.atan2(-dx, -dz) - yaw; df = Math.atan2(Math.sin(df), Math.cos(df));
            const lim = Math.min(0.3, 0.1 + 1.1 / d);
            if (Math.abs(df) > lim || Math.abs(df) >= bd) continue;
            if (!los(sim, p.x, p.z, e.x, e.z)) continue;
            bd = Math.abs(df); best = df;
        }
        if (best !== null) input.onLook(Math.max(-0.018, Math.min(0.018, best * (aim ? 0.1 : 0.14))), 0);
    }
    /* ---------- layout: landscape / portrait ---------- */
    let wasL = null;
    function layout() {
        const L = wide() && !!input.isTouch;
        document.documentElement.classList.toggle('sgL', L);
        const mm = Math.min(190, Math.max(130, Math.min(innerWidth, innerHeight) * 0.24));
        document.documentElement.style.setProperty('--mm89', (mm + 24) + 'px');
        if (touch) {
            spr($('#btn-fire'), 'b_fire', L ? 100 : 104);
            spr($('#btn-swap'), 'b_swap', L ? 58 : 64);
            spr($('#btn-aim'), 'b_aim', L ? 62 : 64);
            spr($('#btn-pause'), 'b_pause', 46);
            spr(rotB, 'b_flip', 46);
            spr(fire2, 'b_fire', 68);
            if (rotB) rotB.style.opacity = rotPref() ? '1' : '.55';
            if (rotB) rotB.style.display = L && !isRot() ? 'none' : '';   /* phone pehle se tedha hai to ghumao button ki zarurat nahi */
        }
        if (slots) {
            const W = innerWidth, H = innerHeight;
            const panelH = Math.max(64, Math.min(96, H * 0.11)), panelY = H - panelH, panelW = Math.min(W - 16, 860), panelX = (W - panelW) / 2;
            const { slotX0, slotSize } = hudPanelLayout(panelW, panelX);
            const y = panelY + panelH / 2 - slotSize / 2, pad = 3;
            Array.from(slots.children).forEach((b, i) => {
                b.style.cssText = `left:${slotX0 + i * (slotSize + 6) - pad}px;top:${y - pad}px;width:${slotSize + pad * 2}px;height:${slotSize + pad * 2}px`;
            });
        }
        wasL = L;
    }
    window.addEventListener('resize', () => setTimeout(layout, 0));
    /* ---------- har 250ms: game kis haal me hai ---------- */
    let ph = '';
    setInterval(() => {
        const p = game.phase;
        if (p === ph) return;
        const was = ph; ph = p;
        setPlaying(!!PLAY[p], input.isTouch);
        if (p !== 'playing' && aim) setAim(false);
        if (p === 'playing' && !PLAY[was]) { kills = 0; streak = 0; kcN.textContent = '0'; }
        kc.classList.toggle('on', p === 'playing');
        document.documentElement.classList.toggle('sgP', p !== 'playing');
        layout();
    }, 250);
    (function loop() { try { assist(); } catch (e) {} requestAnimationFrame(loop); })();
    layout();
    seedCard(game);
    window.__sg89 = { aim: () => aim, rot: isRot, layout, setAim, applyRot, fx: (k) => { mark(k); if (k) killFx(); } };
}

/* ---------- map ka beej (seed) card ---------- */
function seedCard(game) {
    const inp = $('#seed-input'), rnd = $('#seed-random');
    if (!inp || !rnd) return;
    const row = inp.closest('.row'); if (!row) return;
    const card = mk('div', 'seed89');
    const cv = mk('canvas'); cv.width = cv.height = 88;
    const sd = mk('div', '', 'sd');
    const lab = mk('b', '', '', 'MAP KA BEEJ (SEED) — har beej = naya naksha');
    const sr = mk('div', '', 'sr');
    const stx = mk('div', '', 'st', '…');
    const day = mk('button', '', 'small dy', '<img src="/icons/e_target.webp?v=6" alt="">Aaj ka map');
    rnd.innerHTML = '<img src="/icons/e_repeat.webp?v=6" alt="">NAYA';
    sr.append(inp, rnd); sd.append(lab, sr, stx, day); card.append(cv, sd);
    row.replaceWith(card);
    let tm = 0, last = '';
    function draw() {
        const seed = inp.value.trim(); const diff = (game.settings && game.settings.difficulty) || 'normal';
        const k = seed + '|' + diff; if (!seed || k === last) return; last = k;
        let m; try { m = generateMap(seed, diff); } catch (e) { stx.textContent = 'Is beej se map nahi bana — NAYA dabao'; return; }
        const g = cv.getContext('2d'), W = m.w, H = m.h, img = g.createImageData(W, H);
        for (let i = 0; i < W * H; i++) { const o = i * 4, v = m.grid[i]; const c = v === 0 ? [14, 16, 13] : [92, 98, 82]; img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 255; }
        g.putImageData(img, 0, 0);
        const dot = (x, z, col, r) => { g.fillStyle = col; g.fillRect(Math.floor(x / CELL) - r, Math.floor(z / CELL) - r, r * 2 + 1, r * 2 + 1); };
        const ar = m.rooms.find((r) => r.id === m.arenaRoomId); if (ar) dot(ar.cx, ar.cz, '#ff4a3a', 2);
        for (const p of m.pickups) if (p.kind === 'gun') dot(p.x, p.z, '#ffc850', 1);
        dot(m.playerStart.x, m.playerStart.z, '#6aff7a', 2);
        const s = mapStats(m);
        stx.textContent = `${m.rooms.length} kamre · ${s.enemies} dushman · 7 bandook · ${s.medikits} dawa`;
        cv.classList.remove('flip'); void cv.offsetWidth; cv.classList.add('flip');
    }
    const soon = () => { clearTimeout(tm); tm = setTimeout(draw, 220); };
    inp.addEventListener('input', soon);
    rnd.addEventListener('click', () => setTimeout(draw, 0));
    day.addEventListener('click', () => {
        const d = new Date(), z = (n) => String(n).padStart(2, '0');
        inp.value = `din-${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}`; draw();
    });
    document.addEventListener('click', (e) => { if (e.target && e.target.closest && e.target.closest('#diff-row')) setTimeout(draw, 0); }, true);
    setInterval(() => { if (game.phase === 'title' && card.offsetParent) draw(); }, 700);
    draw();
}
