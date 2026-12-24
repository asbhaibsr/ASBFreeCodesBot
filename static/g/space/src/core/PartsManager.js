/* 3D Shooting Game © 2024 hayato-kishikawa — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla + phone controls. */
import { PARTS_DATA } from '../data/partsData.js';
const STORAGE_KEY = 'shooting_game_parts_state';
export class PartsManager {
    state = {
        score: 0,
        bossCore: 0,
        equippedParts: {
            laser_cannon: 0,
            shield_generator: 0,
            booster: 0
        }
    };
    partsById = new Map();
    constructor(){
        PARTS_DATA.forEach((part)=>{
            this.partsById.set(part.id, part);
        });
        this.loadFromStorage();
    }
    getScore() {
        return this.state.score;
    }
    getBossCore() {
        return this.state.bossCore;
    }
    addScore(amount) {
        this.state.score += amount;
        this.saveToStorage();
    }
    addBossCore(amount) {
        this.state.bossCore += amount;
        this.saveToStorage();
    }
    getPartLevel(partId) {
        return this.state.equippedParts[partId] ?? 0;
    }
    getPartDefinition(partId) {
        return this.partsById.get(partId);
    }
    getAllParts() {
        return PARTS_DATA;
    }
    getCurrentStats(partId) {
        const part = this.partsById.get(partId);
        if (!part) {
            return null;
        }
        const currentLevel = this.getPartLevel(partId);
        const levelData = part.levels.find((lvl)=>lvl.level === currentLevel);
        return levelData?.stats ?? null;
    }
    canUpgrade(partId) {
        const part = this.partsById.get(partId);
        if (!part) {
            return false;
        }
        const currentLevel = this.getPartLevel(partId);
        const nextLevel = currentLevel + 1;
        if (nextLevel >= part.levels.length) {
            return false;
        }
        const nextLevelData = part.levels[nextLevel];
        if (!nextLevelData) {
            return false;
        }
        return this.state.score >= nextLevelData.price && this.state.bossCore >= nextLevelData.bossCoreCost;
    }
    upgrade(partId) {
        const part = this.partsById.get(partId);
        if (!part || !this.canUpgrade(partId)) {
            return false;
        }
        const currentLevel = this.getPartLevel(partId);
        const nextLevel = currentLevel + 1;
        const nextLevelData = part.levels[nextLevel];
        if (!nextLevelData) {
            return false;
        }
        this.state.score -= nextLevelData.price;
        this.state.bossCore -= nextLevelData.bossCoreCost;
        this.state.equippedParts[partId] = nextLevel;
        this.saveToStorage();
        return true;
    }
    reset() {
        this.state = {
            score: 0,
            bossCore: 0,
            equippedParts: {
                laser_cannon: 0,
                shield_generator: 0,
                booster: 0
            }
        };
        this.saveToStorage();
    }
    saveToStorage() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
        } catch (err) {
            console.warn('Failed to save parts state:', err);
        }
    }
    loadFromStorage() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                this.state = JSON.parse(saved);
            }
        } catch (err) {
            console.warn('Failed to load parts state:', err);
        }
    }
    dispose() {
        this.saveToStorage();
    }
}
