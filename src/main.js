/**
 * Arabel's Traveling Plan - Main Entry & Scene Router
 * Specification:
 * - Handles transitions between all locations with loading screen cutscene.
 * - Displays origin to destination with appropriate vehicle (Car / Airplane).
 */

import { CONFIG } from './config.js';
import { gameState } from './state.js';
import { sound } from './audio.js';
import { renderTopBar } from './components/topBar.js';
import { renderTitleScreen } from './scenes/titleScreen.js';
import { renderCisaukScene } from './scenes/cisauk.js';
import { renderTravelMapScene } from './scenes/travelMap.js';
import { renderTravelCutscene } from './scenes/travelCutscene.js';
import { renderSerangScene } from './scenes/serang.js';
import { renderMagelangScene } from './scenes/magelang.js';
import { renderJogjaScene } from './scenes/jogja.js';
import { renderBaliScene } from './scenes/bali.js';
import { renderBunakenScene } from './scenes/bunaken.js';
import { renderTokyoScene } from './scenes/tokyo.js';
import { renderSaharaScene } from './scenes/sahara.js';
import { renderKalimantanScene } from './scenes/kalimantan.js';
import { renderSumatraScene } from './scenes/sumatra.js';
import { renderPapuaScene } from './scenes/papua.js';
import { renderKomodoScene } from './scenes/komodo.js';

class GameApp {
  constructor() {
    this.appContainer = document.getElementById('app');
    this.topBarEl = null;
    this.contentContainer = null;
    this.currentView = 'title';
    this.currentLocationId = 'cisauk';
    this.init();
  }

  init() {
    this.appContainer.innerHTML = '';

    // Render Top Navigation Bar (Hidden on Title Screen)
    this.topBarEl = renderTopBar(this.appContainer, {
      onGoHome: () => this.travelTo('cisauk'),
      onOpenMap: () => this.showTravelMap()
    });

    // Content container for dynamic scenes
    this.contentContainer = document.createElement('main');
    this.contentContainer.className = 'game-viewport';
    this.contentContainer.id = 'game-viewport';
    this.appContainer.appendChild(this.contentContainer);

    // Initial View: Directly open game at Cisauk scene automatically
    this.renderCisauk();
  }

  getLocationName(id) {
    if (id === 'cisauk') return 'Rumah Cisauk';
    const found = CONFIG.destinations.find(d => d.id === id);
    if (found) return found.shortName || found.name;
    return id.charAt(0).toUpperCase() + id.slice(1);
  }

  showTitleScreen() {
    this.currentView = 'title';
    if (this.topBarEl) {
      this.topBarEl.classList.add('hidden');
    }

    renderTitleScreen(this.contentContainer, {
      onStart: () => {
        this.renderCisauk();
      }
    });
  }

  travelTo(targetLocationId) {
    const fromId = this.currentLocationId;
    const toId = targetLocationId;

    if (fromId === toId && this.currentView === toId) {
      // Already there
      return;
    }

    const fromName = this.getLocationName(fromId);
    const toName = this.getLocationName(toId);

    // Island and international destinations use the airplane transition.
    sound.stopPapuaSong();
    sound.startBGM();
    const flightDestinations = ['bali', 'bunaken', 'tokyo', 'sahara', 'sumatra', 'papua', 'komodo'];
    const isFlight = flightDestinations.includes(fromId) || flightDestinations.includes(toId);
    const vehicle = isFlight ? 'airplane' : 'car';

    // Show loading transition cutscene
    renderTravelCutscene(this.contentContainer, {
      fromName,
      toName,
      vehicle,
      onArrival: () => {
        this.currentLocationId = toId;
        if (toId === 'cisauk') {
          this.renderCisauk();
        } else {
          this.renderDestination(toId);
        }
      }
    });
  }

  renderCisauk() {
    this.currentView = 'cisauk';
    this.currentLocationId = 'cisauk';
    sound.setLocationMusic('cisauk');
    if (this.topBarEl) {
      this.topBarEl.classList.remove('hidden');
    }
    gameState.setCurrentDestination('cisauk');
    renderCisaukScene(this.contentContainer, {
      onOpenMap: () => this.showTravelMap()
    });
  }

  showTravelMap() {
    sound.stopPapuaSong();
    sound.startBGM();
    this.currentView = 'map';
    if (this.topBarEl) {
      this.topBarEl.classList.remove('hidden');
    }
    renderTravelMapScene(this.contentContainer, {
      onSelectDestination: (dest) => this.travelTo(dest.id),
      onBackHome: () => this.travelTo('cisauk')
    });
  }

  renderDestination(destId) {
    this.currentView = destId;
    this.currentLocationId = destId;
    sound.setLocationMusic(destId);
    if (this.topBarEl) {
      this.topBarEl.classList.remove('hidden');
    }
    gameState.setCurrentDestination(destId);

    switch (destId) {
      case 'serang':
        renderSerangScene(this.contentContainer);
        break;
      case 'magelang':
        renderMagelangScene(this.contentContainer);
        break;
      case 'jogja':
        renderJogjaScene(this.contentContainer);
        break;
      case 'bali':
        renderBaliScene(this.contentContainer);
        break;
      case 'bunaken':
        renderBunakenScene(this.contentContainer);
        break;
      case 'tokyo':
        renderTokyoScene(this.contentContainer);
        break;
      case 'sahara':
        renderSaharaScene(this.contentContainer);
        break;
      case 'kalimantan':
        renderKalimantanScene(this.contentContainer);
        break;
      case 'sumatra':
        renderSumatraScene(this.contentContainer);
        break;
      case 'papua':
        renderPapuaScene(this.contentContainer);
        break;
      case 'komodo':
        renderKomodoScene(this.contentContainer);
        break;
      default:
        this.renderCisauk();
        break;
    }
  }
}

// Start application when DOM is ready
window.addEventListener('DOMContentLoaded', () => {
  new GameApp();

  // Autoplay compliance: start audio on user gesture
  const startAudioOnGesture = () => {
    sound.init();
    if (sound.isEnabled()) {
      sound.startBGM();
    }
    window.removeEventListener('pointerdown', startAudioOnGesture);
    window.removeEventListener('keydown', startAudioOnGesture);
  };
  window.addEventListener('pointerdown', startAudioOnGesture);
  window.addEventListener('keydown', startAudioOnGesture);
});
