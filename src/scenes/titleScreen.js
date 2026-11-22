/**
 * Scene: Opening / Title Screen
 * Specification:
 * - Left 1/3: Arabel with gentle slow up/down floating motion.
 * - Center to Right 2/3: Logo "Arabel's Travel Plan" with subtle slow zoom in zoom out motion.
 * - Under Logo: Big "Mulai" button to open the first scene (Cisauk).
 */

import { sound } from '../audio.js';

export function renderTitleScreen(container, { onStart }) {
  const sceneEl = document.createElement('div');
  sceneEl.className = 'scene scene-title';

  sceneEl.innerHTML = `
    <!-- Playful Sky & Sparkles Background -->
    <div class="title-bg">
      <div class="title-cloud cloud-1">☁️</div>
      <div class="title-cloud cloud-2">☁️</div>
      <div class="title-cloud cloud-3">☁️</div>
      <div class="title-sun">☀️</div>
      <div class="title-sparkle sp-1">✨</div>
      <div class="title-sparkle sp-2">🌸</div>
      <div class="title-sparkle sp-3">🌟</div>
      <div class="title-sparkle sp-4">🎈</div>
    </div>

    <!-- Main Title Layout: 1/3 Left, 2/3 Center-to-Right -->
    <div class="title-layout">
      <!-- Left 1/3: Arabel Floating Up/Down -->
      <div class="title-left-col">
        <div class="title-arabel-wrap">
          <img 
            src="public/assets/characters/arabel/arabel.png" 
            alt="Arabel" 
            class="title-arabel-img gentle-float"
          />
          <div class="title-arabel-greeting">
            <span>Halo! Aku Arabel! 👋💖</span>
          </div>
        </div>
      </div>

      <!-- Right 2/3: Animated Logo & Mulai Button -->
      <div class="title-right-col">
        <div class="title-logo-wrap gentle-zoom">
          <img 
            src="public/assets/ui/logo.png" 
            alt="Arabel's Travel Plan" 
            class="title-logo-img" 
          />
        </div>

        <div class="title-action-wrap">
          <button class="btn btn-title-start" id="btn-start-game">
            <span class="btn-start-icon">▶️</span>
            <span class="btn-start-text">Mulai</span>
            <span class="btn-start-sparkle">✨</span>
          </button>
        </div>
      </div>
    </div>
  `;

  container.innerHTML = '';
  container.appendChild(sceneEl);

  const startBtn = sceneEl.querySelector('#btn-start-game');
  startBtn.addEventListener('click', () => {
    sound.init();
    sound.playVictory();
    sound.startBGM();

    startBtn.classList.add('btn-clicked');
    sceneEl.classList.add('title-fade-out');

    setTimeout(() => {
      if (onStart) onStart();
    }, 450);
  });
}
