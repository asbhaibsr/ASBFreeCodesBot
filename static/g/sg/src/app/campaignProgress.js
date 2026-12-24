/* Seventh Gun © 2026 Guillem Cantallops Ramis — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla. */
export const CAMPAIGN_PROGRESS_KEY = 'seventh-gun.campaign';
const DIFFICULTIES = [
    'easy',
    'normal',
    'hard'
];
const AMMO_TYPES = [
    'bullets',
    'shells',
    'nails',
    'grenades',
    'cores',
    'void'
];
function defaultStorage() {
    try {
        if (typeof localStorage === 'undefined') return null;
        return localStorage;
    } catch  {
        return null;
    }
}
function resolveStorage(storage) {
    return storage ?? defaultStorage();
}
function parseDifficulty(raw) {
    return typeof raw === 'string' && DIFFICULTIES.includes(raw) ? raw : 'normal';
}
function parseLoadout(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const o = raw;
    const ownedIn = Array.isArray(o.owned) ? o.owned : [];
    const owned = [
        false,
        false,
        false,
        false,
        false,
        false,
        false,
        false
    ];
    for(let i = 0; i < 8; i++)owned[i] = ownedIn[i] === true;
    if (!owned[1]) owned[1] = true;
    const ammoSrc = o.ammo && typeof o.ammo === 'object' ? o.ammo : {};
    const ammo = {
        bullets: 0,
        shells: 0,
        nails: 0,
        grenades: 0,
        cores: 0,
        void: 0
    };
    for (const t of AMMO_TYPES){
        const v = ammoSrc[t];
        ammo[t] = typeof v === 'number' && Number.isFinite(v) ? Math.max(0, v) : 0;
    }
    const gun = typeof o.gun === 'number' && o.gun >= 1 && o.gun <= 7 && owned[o.gun] ? o.gun : 1;
    return {
        owned,
        ammo,
        gun
    };
}
export function parseCampaignProgress(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const o = raw;
    const loadout = parseLoadout(o.loadout);
    if (!loadout) return null;
    const nextMap = typeof o.nextMap === 'number' && Number.isFinite(o.nextMap) ? Math.max(1, Math.min(8, Math.floor(o.nextMap))) : 1;
    const progress = {
        difficulty: parseDifficulty(o.difficulty),
        nextMap,
        loadout
    };
    if (typeof o.unlocked === 'number' && Number.isFinite(o.unlocked)) {
        progress.unlocked = Math.max(1, Math.min(7, Math.floor(o.unlocked)));
    }
    if (typeof o.mapStartedAt === 'number' && Number.isFinite(o.mapStartedAt)) {
        progress.mapStartedAt = o.mapStartedAt;
    }
    return progress;
}
export function loadCampaignProgress(storage) {
    const store = resolveStorage(storage);
    if (!store) return null;
    try {
        const raw = store.getItem(CAMPAIGN_PROGRESS_KEY);
        if (!raw) return null;
        return parseCampaignProgress(JSON.parse(raw));
    } catch  {
        return null;
    }
}
export function saveCampaignProgress(progress, storage) {
    const store = resolveStorage(storage);
    if (!store) return;
    try {
        store.setItem(CAMPAIGN_PROGRESS_KEY, JSON.stringify(progress));
    } catch  {}
}
export function clearCampaignProgress(storage) {
    const store = resolveStorage(storage);
    if (!store) return;
    try {
        if (store.removeItem) store.removeItem(CAMPAIGN_PROGRESS_KEY);
        else store.setItem(CAMPAIGN_PROGRESS_KEY, '');
    } catch  {}
}
export function canContinue(progress) {
    return !!progress && progress.nextMap >= 2 && progress.nextMap <= 7;
}
export function unlockedThrough(progress) {
    if (!progress) return 1;
    const raw = typeof progress.unlocked === 'number' ? progress.unlocked : progress.nextMap;
    return Math.max(1, Math.min(7, Math.floor(raw)));
}
export function isMapUnlocked(n, progress) {
    return n >= 1 && n <= 7 && n <= unlockedThrough(progress);
}
export function applyMapWin(progress, completed, loadout, difficulty) {
    const done = Math.max(1, Math.min(7, Math.floor(completed)));
    const prevNext = progress?.nextMap ?? 1;
    const unlocked = Math.min(7, Math.max(unlockedThrough(progress), done >= 7 ? 7 : done + 1));
    const onFrontier = done >= prevNext;
    return {
        difficulty,
        nextMap: onFrontier ? Math.min(8, done + 1) : prevNext,
        loadout: onFrontier ? loadout : progress?.loadout ?? loadout,
        unlocked
    };
}
