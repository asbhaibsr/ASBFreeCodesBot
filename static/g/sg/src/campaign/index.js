/* Seventh Gun © 2026 Guillem Cantallops Ramis — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla. */
import { compileDsl, intermissionLines, referenceLoadout } from './compileDsl.js';
import foundry from './maps/01-foundry.json.js';
import gullet from './maps/02-gullet.json.js';
import catacombs from './maps/03-catacombs.json.js';
import pit from './maps/04-pit.json.js';
import spire from './maps/05-spire.json.js';
import ward from './maps/06-ward.json.js';
import sanctum from './maps/07-sanctum.json.js';
const SOURCES = [
    foundry,
    gullet,
    catacombs,
    pit,
    spire,
    ward,
    sanctum
];
function compileOne(dsl, index) {
    const { blueprint, map, warnings } = compileDsl(dsl, {
        seed: `campaign:${dsl.id}`
    });
    return {
        index,
        id: dsl.id,
        title: dsl.title,
        subtitle: dsl.subtitle ?? '',
        intermission: intermissionLines(dsl),
        victoryTitle: dsl.victoryTitle,
        victoryBody: dsl.victoryBody,
        incomingGuns: dsl.incomingGuns.slice(),
        incomingLoadout: referenceLoadout(dsl),
        dsl,
        blueprint,
        map,
        warnings
    };
}
export const CAMPAIGN = SOURCES.map((dsl, i)=>compileOne(dsl, i + 1));
export function campaignMap(n) {
    return CAMPAIGN[n - 1];
}
export { compileDsl, referenceLoadout, snapshotLoadout, campaignEconomy, ECONOMY_FLOOR, intermissionLines } from './compileDsl.js';
