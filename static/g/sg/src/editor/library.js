/* Seventh Gun © 2026 Guillem Cantallops Ramis — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla. */
export const MYMAPS_KEY = 'seventh-gun.mymaps';
export const MYMAPS_CAP = 40;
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
export function parseLibraryEntry(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const o = raw;
    if (typeof o.id !== 'string' || !o.id) return null;
    if (typeof o.code !== 'string' || !o.code) return null;
    const title = typeof o.title === 'string' && o.title.trim() ? o.title.trim() : 'UNTITLED';
    const savedAt = typeof o.savedAt === 'number' && Number.isFinite(o.savedAt) ? o.savedAt : 0;
    return {
        id: o.id,
        title,
        savedAt,
        code: o.code
    };
}
export function loadLibrary(storage) {
    const store = resolveStorage(storage);
    if (!store) return [];
    try {
        const raw = store.getItem(MYMAPS_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        const out = [];
        for (const item of parsed){
            const e = parseLibraryEntry(item);
            if (e) out.push(e);
        }
        return out;
    } catch  {
        return [];
    }
}
export function saveLibrary(entries, storage) {
    const store = resolveStorage(storage);
    if (!store) return;
    try {
        store.setItem(MYMAPS_KEY, JSON.stringify(entries));
    } catch  {}
}
export function newLibraryId(savedAt = Date.now()) {
    return `m${savedAt.toString(36)}`;
}
export function upsertLibrary(input, storage) {
    const entries = loadLibrary(storage);
    const savedAt = input.savedAt ?? Date.now();
    const id = input.id ?? newLibraryId(savedAt);
    const next = {
        id,
        title: input.title.trim() || 'UNTITLED',
        savedAt,
        code: input.code
    };
    const filtered = entries.filter((e)=>e.id !== id);
    filtered.unshift(next);
    if (filtered.length > MYMAPS_CAP) filtered.length = MYMAPS_CAP;
    saveLibrary(filtered, storage);
    return filtered;
}
export function filenameFromTitle(title) {
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
    return `${slug || 'untitled'}.sgmap`;
}
