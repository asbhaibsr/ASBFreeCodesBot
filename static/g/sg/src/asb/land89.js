/* Copyright by - @asbhaibsr · ASB Games v89 — Seventh Gun ko tedha (landscape) khelna.
   Seedhe phone par game chalu hote hi screen 90° ghum jati hai — Free Fire jaisa lamba nazara.
   ASB Android app me asli landscape (ASBNative.setLandscape), baaki jagah CSS se ghumana.
   Phone khud tedha kiya (Auto-rotate) to CSS wala ghumana apne aap band. */
const DW = Object.getOwnPropertyDescriptor(window, 'innerWidth') || Object.getOwnPropertyDescriptor(Window.prototype, 'innerWidth');
const DH = Object.getOwnPropertyDescriptor(window, 'innerHeight') || Object.getOwnPropertyDescriptor(Window.prototype, 'innerHeight');
const realW = () => (DW && DW.get ? DW.get.call(window) : document.documentElement.clientWidth);
const realH = () => (DH && DH.get ? DH.get.call(window) : document.documentElement.clientHeight);
let rot = false;
try {
    Object.defineProperty(window, 'innerWidth', { configurable: true, get() { return rot ? realH() : realW(); } });
    Object.defineProperty(window, 'innerHeight', { configurable: true, get() { return rot ? realW() : realH(); } });
} catch (e) {}
/* touch ka asli (screen) point → game ka point. Ghume hue me: x = screen ka y, y = chaudai − screen ka x */
export function tx(t) { return rot ? t.clientY : t.clientX; }
export function ty(t) { return rot ? realW() - t.clientX : t.clientY; }
export function isRot() { return rot; }
export function wide() { return window.innerWidth > window.innerHeight; }

const PREF = 'asb_sg_rot';
export function rotPref() { try { return localStorage.getItem(PREF) !== '0'; } catch (e) { return true; } }
export function setRotPref(on) { try { localStorage.setItem(PREF, on ? '1' : '0'); } catch (e) {} }

function nat() { let N = null; try { N = window.ASBNative || (window.parent && window.parent !== window && window.parent.ASBNative) || null; } catch (e) {} return N && N.setLandscape ? N : null; }
const css = document.createElement('style');
css.textContent =
    'html.r89,html.r89 body{overflow:hidden!important}' +
    'html.r89 body{position:fixed!important;left:0!important;top:0!important;transform-origin:0 0;transform:rotate(90deg) translateY(-100%)}' +
    'html.r89 #fullmap-canvas{max-width:none!important;max-height:none!important}' +
    'html.r89 .panel{max-height:calc(var(--r89w,100vw) - 24px);overflow-y:auto}' +
    '#rot89{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;pointer-events:none;opacity:0;transition:opacity .25s}' +
    '#rot89.on{opacity:1}#rot89 i{width:58px;height:96px;border:4px solid #ffd24a;border-radius:12px;box-shadow:0 0 30px rgba(255,210,74,.5);animation:rot89 1s ease-in-out forwards}' +
    '@keyframes rot89{0%{transform:rotate(0)}70%,100%{transform:rotate(90deg)}}';
document.head.appendChild(css);

let want = false, natOn = false, timer = 0;
function hint() {
    let h = document.getElementById('rot89');
    if (!h) { h = document.createElement('div'); h.id = 'rot89'; h.innerHTML = '<i></i>'; document.body.appendChild(h); }
    h.classList.remove('on'); void h.offsetWidth; h.classList.add('on');
    clearTimeout(timer); timer = setTimeout(() => h.classList.remove('on'), 1200);
}
function fire() { try { window.dispatchEvent(new Event('resize')); } catch (e) {} }
/* on = game chal raha hai (khel/ruka/naksha/mara) */
export function setPlaying(on, touch) {
    want = !!on && !!touch && rotPref();
    apply();
}
export function apply() {
    const N = nat();
    if (N) {
        if (want !== natOn) { natOn = want; try { N.setLandscape(want); } catch (e) {} }
        if (rot) { rot = false; document.documentElement.classList.remove('r89'); document.body.style.width = document.body.style.height = ''; fire(); }
        return;
    }
    const need = want && realH() > realW();
    if (need === rot) { if (rot) size(); return; }
    rot = need;
    document.documentElement.classList.toggle('r89', rot);
    if (rot) { size(); hint(); } else { document.body.style.width = document.body.style.height = ''; }
    fire();
}
function size() {
    const W = realW(), H = realH();
    document.body.style.width = H + 'px'; document.body.style.height = W + 'px';
    document.documentElement.style.setProperty('--r89w', W + 'px');
}
window.addEventListener('resize', (e) => { if (e.isTrusted) apply(); });
try { screen.orientation && screen.orientation.addEventListener('change', () => setTimeout(apply, 120)); } catch (e) {}
