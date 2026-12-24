/* Seventh Gun © 2026 Guillem Cantallops Ramis — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla. */
import { GEN_VERSION } from '../sim/types.js';
export const MAP_LOG_KEY = 'seventh-gun.maplog';
export const MAP_LOG_CAP = 200;
const DIFFICULTIES = [
    'easy',
    'normal',
    'hard'
];
const OUTCOMES = [
    'won',
    'died',
    'quit'
];
const EMPTY_DEFAULTS = {
    difficulty: 'normal',
    startedAt: 0,
    genVersion: 0
};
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
    return typeof raw === 'string' && DIFFICULTIES.includes(raw) ? raw : EMPTY_DEFAULTS.difficulty;
}
function parseStartedAt(raw) {
    if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
    if (typeof raw === 'string') {
        const n = Date.parse(raw);
        if (!Number.isNaN(n)) return n;
    }
    return EMPTY_DEFAULTS.startedAt;
}
function parseGenVersion(raw) {
    return typeof raw === 'number' && Number.isFinite(raw) ? raw : EMPTY_DEFAULTS.genVersion;
}
function parseOutcome(raw) {
    return typeof raw === 'string' && OUTCOMES.includes(raw) ? raw : undefined;
}
function parseOptionalNumber(raw) {
    return typeof raw === 'number' && Number.isFinite(raw) ? raw : undefined;
}
export function parseMapLogEntry(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const o = raw;
    if (typeof o.seed !== 'string' || !o.seed) return null;
    if (o.seed.startsWith('campaign:')) return null;
    const entry = {
        ...EMPTY_DEFAULTS,
        seed: o.seed,
        difficulty: parseDifficulty(o.difficulty),
        startedAt: parseStartedAt(o.startedAt),
        genVersion: parseGenVersion(o.genVersion)
    };
    const outcome = parseOutcome(o.outcome);
    if (outcome) entry.outcome = outcome;
    const durationSec = parseOptionalNumber(o.durationSec);
    if (durationSec !== undefined) entry.durationSec = durationSec;
    const kills = parseOptionalNumber(o.kills);
    if (kills !== undefined) entry.kills = kills;
    return entry;
}
export function loadMapLog(storage) {
    const store = resolveStorage(storage);
    if (!store) return [];
    try {
        const raw = store.getItem(MAP_LOG_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        const entries = [];
        for (const item of parsed){
            const entry = parseMapLogEntry(item);
            if (entry) entries.push(entry);
        }
        return entries;
    } catch  {
        return [];
    }
}
export function saveMapLog(entries, storage) {
    const store = resolveStorage(storage);
    if (!store) return;
    try {
        store.setItem(MAP_LOG_KEY, JSON.stringify(entries));
    } catch  {}
}
export function shouldLogRun(runKind, seed) {
    return runKind === 'maze' && !!seed && !seed.startsWith('campaign:');
}
export function prependMapLog(input, storage) {
    if (!shouldLogRun('maze', input.seed)) return loadMapLog(storage);
    const entries = loadMapLog(storage);
    const entry = {
        seed: input.seed,
        difficulty: input.difficulty,
        startedAt: input.startedAt ?? Date.now(),
        genVersion: input.genVersion ?? GEN_VERSION
    };
    entries.unshift(entry);
    if (entries.length > MAP_LOG_CAP) entries.length = MAP_LOG_CAP;
    saveMapLog(entries, storage);
    return entries;
}
export function patchLatestMapLog(match, patch, storage) {
    const entries = loadMapLog(storage);
    const i = entries.findIndex((e)=>{
        if (e.seed !== match.seed) return false;
        if (match.startedAt !== undefined && e.startedAt !== match.startedAt) return false;
        if (match.difficulty !== undefined && e.difficulty !== match.difficulty) return false;
        return true;
    });
    if (i === -1) return entries;
    const next = {
        ...entries[i],
        outcome: patch.outcome
    };
    if (patch.durationSec !== undefined) next.durationSec = patch.durationSec;
    if (patch.kills !== undefined) next.kills = patch.kills;
    entries[i] = next;
    saveMapLog(entries, storage);
    return entries;
}
export function formatRelativeTime(startedAt, now = Date.now()) {
    if (!startedAt) return 'unknown';
    const delta = Math.max(0, now - startedAt);
    const sec = Math.floor(delta / 1000);
    if (sec < 45) return 'just now';
    const min = Math.floor(sec / 60);
    if (min < 60) return `${min}m ago`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr}h ago`;
    const day = Math.floor(hr / 24);
    if (day < 14) return `${day}d ago`;
    try {
        return new Date(startedAt).toLocaleDateString();
    } catch  {
        return 'unknown';
    }
}
