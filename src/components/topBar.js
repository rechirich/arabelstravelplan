/**
 * Arabel's Traveling Plan - Top Bar Navigation
 * Big friendly buttons for preschool children & parents
 * (Sticker book removed as requested)
 */

import { gameState } from '../state.js';
import { sound } from '../audio.js';
import { openParentsModal } from './parentsModal.js';

export function renderTopBar(container, { onGoHome, onOpenMap }) {
  const topBar = document.createElement('header');
  topBar.className = 'top-bar';

  topBar.innerHTML = `
    <div class="top-bar-left">
      <button class="btn btn-nav btn-home" id="btn-top-home" title="Rumah Cisauk" aria-label="Rumah Cisauk">
        <span class="btn-icon">🏡</span>
      </button>

      <button class="btn btn-nav btn-map" id="btn-top-map" title="Peta perjalanan" aria-label="Peta perjalanan">
        <span class="btn-icon">🗺️</span>
      </button>
    </div>

    <div class="top-bar-right">
      <div class="coin-pill" id="coin-counter-pill" title="Koin Arabel">
        <img src="public/assets/items/coin.svg" class="coin-icon coin-spin" alt="Koin" />
        <span class="coin-value" id="top-coin-value">${gameState.getCoins()}</span>
      </div>

      <button class="btn btn-icon-only btn-sound" id="btn-top-sound" title="Suara">
        <span id="sound-icon">${sound.isEnabled() ? '🔊' : '🔇'}</span>
      </button>

      <button class="btn btn-icon-only btn-parents" id="btn-top-parents" title="Pengaturan Orang Tua">
        <span>⚙️</span>
      </button>
    </div>
  `;

  container.appendChild(topBar);

  // Wire events
  const homeBtn = topBar.querySelector('#btn-top-home');
  const mapBtn = topBar.querySelector('#btn-top-map');
  const soundBtn = topBar.querySelector('#btn-top-sound');
  const parentsBtn = topBar.querySelector('#btn-top-parents');
  const soundIcon = topBar.querySelector('#sound-icon');
  const coinVal = topBar.querySelector('#top-coin-value');

  homeBtn.addEventListener('click', () => {
    sound.playPop();
    if (onGoHome) onGoHome();
  });

  mapBtn.addEventListener('click', () => {
    sound.playPop();
    if (onOpenMap) onOpenMap();
  });

  soundBtn.addEventListener('click', () => {
    const isNowOn = sound.toggle();
    soundIcon.textContent = isNowOn ? '🔊' : '🔇';
  });

  parentsBtn.addEventListener('click', () => {
    sound.playPop();
    openParentsModal();
  });

  // Reactive coin updates
  gameState.subscribe((state) => {
    coinVal.textContent = state.coins;
  });

  return topBar;
}
