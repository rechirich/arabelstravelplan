/**
 * Arabel's Traveling Plan - Game State Management
 * Persistent storage with LocalStorage & reactive listeners
 */

import { CONFIG } from './config.js';

const STORAGE_KEY = 'arabel_travel_v1';

class GameState {
  constructor() {
    this.listeners = [];
    this.state = this.loadState();
  }

  getDefaultState() {
    return {
      coins: CONFIG.initialCoins,
      // Every trip is available from the start; coins remain rewards for activities.
      unlockedDestinations: CONFIG.destinations.map(destination => destination.id),
      currentDestination: 'cisauk',
      stickers: [],
      activeCatId: 'si-telon',
      stats: {
        catsFed: 0,
        yarnPlayed: 0,
        plantsWatered: 0,
        toysTidied: 0,
        activitiesCompleted: 0
      }
    };
  }

  loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          ...this.getDefaultState(),
          ...parsed,
          // Migrate older saves so every destination stays available.
          unlockedDestinations: [...new Set([
            ...this.getDefaultState().unlockedDestinations,
            ...(Array.isArray(parsed.unlockedDestinations) ? parsed.unlockedDestinations : [])
          ])],
          stats: {
            ...this.getDefaultState().stats,
            ...(parsed.stats || {})
          }
        };
      }
    } catch (e) {
      console.warn('Failed to read saved progress, using default:', e);
    }
    return this.getDefaultState();
  }

  saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.warn('Failed to save progress to localStorage:', e);
    }
    this.notify();
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    this.listeners.forEach(fn => fn(this.state));
  }

  get() {
    return this.state;
  }

  getCoins() {
    return this.state.coins;
  }

  addCoins(amount) {
    this.state.coins = Math.max(0, this.state.coins + amount);
    this.saveState();
  }

  spendCoins(amount) {
    this.state.coins = Math.max(0, this.state.coins - Math.abs(amount));
    this.saveState();
  }

  isUnlocked(destId) {
    return this.state.unlockedDestinations.includes(destId);
  }

  unlockDestination(destId) {
    if (!this.state.unlockedDestinations.includes(destId)) {
      this.state.unlockedDestinations.push(destId);
      this.saveState();
      return true;
    }
    return false;
  }

  hasSticker(stickerId) {
    return this.state.stickers.includes(stickerId);
  }

  addSticker(stickerId) {
    if (!this.state.stickers.includes(stickerId)) {
      this.state.stickers.push(stickerId);
      this.saveState();
      return true;
    }
    return false;
  }

  setCurrentDestination(destId) {
    this.state.currentDestination = destId;
    this.saveState();
  }

  setActiveCat(catId) {
    this.state.activeCatId = catId;
    this.saveState();
  }

  recordActivity(type) {
    if (this.state.stats[type] !== undefined) {
      this.state.stats[type]++;
    }
    this.state.stats.activitiesCompleted++;
    this.saveState();
  }

  resetProgress() {
    this.state = this.getDefaultState();
    this.saveState();
  }
}

export const gameState = new GameState();
