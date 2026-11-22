/**
 * Scene: D.I. Yogyakarta - Bonus Round Greeting Oma & Opa
 * Specification:
 * - Background: Jogja.png
 * - Bonus Round! Player only needs to greet Oma & Opa.
 * - Each tap on Oma or Opa awards +1 coin with joyful dialogue & animations.
 * - Maximum 20 coins per visit to Jogja.
 * - Clear on-screen counter: Koin Jogja: X / 20.
 */

import { gameState } from '../state.js';
import { sound } from '../audio.js';
import { animateCoinFly } from '../components/celebration.js';

export function renderJogjaScene(container, { onBackHome, onOpenMap }) {
  const sceneEl = document.createElement('div');
  sceneEl.className = 'scene scene-destination scene-jogja';

  let bonusCoinsCollected = 0;
  const maxBonusCoins = 20;

  const omaDialogues = [
    "Sugeng rawuh Arabel sayang! 🌸",
    "Cucu Oma yang pintar dan manis! 💖",
    "Ini uang jajan untuk Arabel! 🪙",
    "Oma kangen sekali memeluk Arabel! 🤗",
    "Arabel sudah makan belum, nak? 🍲",
    "Senang sekali Arabel datang ke Jogja! ✨"
  ];

  const opaDialogues = [
    "Halo cucu kesayangan Opa! 👴✨",
    "Opa bangga sekali sama Arabel! 🌟",
    "Pintar sekali menyapa Opa! Ini koin untukmu! 🪙",
    "Nanti Opa ajak jalan-jalan keliling Jogja ya! 🛺",
    "Sehat dan bahagia selalu cucuku! 💖",
    "Arabel makin ceria dan bersemangat! 🎉"
  ];

  sceneEl.innerHTML = `
    <!-- Background Image -->
    <div class="scene-bg" style="background-image: url('public/assets/backgrounds/jogja.png');">
      <div class="dest-overlay-gradient"></div>
    </div>

    <!-- Location & Bonus Banner -->
    <div class="jogja-top-bar">
      <div class="jogja-banner">
        <span class="location-badge">📍 Tugu D.I. Yogyakarta</span>
        <h2>🎁 Babak Bonus: Sayang Oma & Opa!</h2>
        <p class="jogja-instruction">Ketuk Oma dan Opa sebanyak-banyaknya untuk menyapa & dapat koin! (Maks 20 Koin)</p>
      </div>

      <!-- Bonus Coin Counter -->
      <div class="jogja-counter-pill" id="jogja-counter-pill">
        <img src="public/assets/items/coin.svg" class="coin-spin" alt="Koin" />
        <span>Koin Jogja: <strong id="jogja-coin-count">0</strong> / 20</span>
      </div>
    </div>

    <!-- Grandparents Interactive Stage -->
    <div class="jogja-stage">
      <!-- Oma (Left) -->
      <div class="greet-grandparent-card" id="card-oma" title="Ketuk Oma untuk Menyapa!">
        <div class="greet-sparkles">🌸 ✨ 🌸</div>
        <img src="public/assets/characters/jogja/oma.png" class="greet-sprite" id="sprite-oma" alt="Oma" />
        <div class="greet-tag">Oma 👵</div>
        <div class="greet-bubble hidden" id="bubble-oma">Sugeng rawuh Arabel sayang! 🌸</div>
      </div>

      <!-- Arabel (Center) -->
      <div class="greet-arabel-card">
        <img src="public/assets/characters/arabel/arabel.png" class="greet-arabel-sprite gentle-float" alt="Arabel" />
        <div class="arabel-greet-bubble" id="bubble-arabel-jogja">Arabel sayang Oma & Opa! 💖</div>
        <div class="greet-tag">Arabel 👧</div>
      </div>

      <!-- Opa (Right) -->
      <div class="greet-grandparent-card" id="card-opa" title="Ketuk Opa untuk Menyapa!">
        <div class="greet-sparkles">🌟 🪙 🌟</div>
        <img src="public/assets/characters/jogja/opa.png" class="greet-sprite" id="sprite-opa" alt="Opa" />
        <div class="greet-tag">Opa 👴</div>
        <div class="greet-bubble hidden" id="bubble-opa">Halo cucu kesayangan Opa! ✨</div>
      </div>
    </div>

    <!-- Max Reached Celebration Banner -->
    <div class="jogja-max-banner hidden" id="jogja-max-banner">
      <div class="max-card bounce-in">
        <h3>🎉 Hore! Maksimal 20 Koin Bonus Tercapai! 🎉</h3>
        <p>Oma dan Opa sangat senang disapa Arabel berkali-kali! Terima kasih cucu tercinta! 💖</p>
      </div>
    </div>

    <!-- Bottom Navigation Bar -->
    <div class="dest-bottom-bar">
      <button class="btn btn-secondary btn-large" id="btn-jogja-home">
        <span>🏡 Kembali ke Cisauk</span>
      </button>

      <button class="btn btn-primary btn-large" id="btn-jogja-map">
        <span>🗺️ Buka Peta Lain</span>
      </button>
    </div>
  `;

  container.innerHTML = '';
  container.appendChild(sceneEl);

  // References
  const counterNum = sceneEl.querySelector('#jogja-coin-count');
  const maxBanner = sceneEl.querySelector('#jogja-max-banner');
  const cardOma = sceneEl.querySelector('#card-oma');
  const cardOpa = sceneEl.querySelector('#card-opa');
  const spriteOma = sceneEl.querySelector('#sprite-oma');
  const spriteOpa = sceneEl.querySelector('#sprite-opa');
  const bubbleOma = sceneEl.querySelector('#bubble-oma');
  const bubbleOpa = sceneEl.querySelector('#bubble-opa');
  const bubbleArabel = sceneEl.querySelector('#bubble-arabel-jogja');

  const handleGreet = (who, e) => {
    sound.playPop();

    const rect = e.currentTarget.getBoundingClientRect();

    if (bonusCoinsCollected < maxBonusCoins) {
      bonusCoinsCollected++;
      counterNum.textContent = bonusCoinsCollected;
      gameState.addCoins(1);

      animateCoinFly(rect.left + rect.width / 2, rect.top + 60);

      if (bonusCoinsCollected === maxBonusCoins) {
        sound.playVictory();
        maxBanner.classList.remove('hidden');
        bubbleArabel.textContent = 'Horeee! Dapat 20 koin penuh dari Oma & Opa! 🎉';
      }
    }

    if (who === 'oma') {
      spriteOma.classList.add('jump-joy');
      setTimeout(() => spriteOma.classList.remove('jump-joy'), 400);

      const phrase = omaDialogues[Math.floor(Math.random() * omaDialogues.length)];
      bubbleOma.textContent = phrase;
      bubbleOma.classList.remove('hidden');
      bubbleOma.classList.add('show');
      setTimeout(() => bubbleOma.classList.remove('show'), 2200);

    } else if (who === 'opa') {
      spriteOpa.classList.add('jump-joy');
      setTimeout(() => spriteOpa.classList.remove('jump-joy'), 400);

      const phrase = opaDialogues[Math.floor(Math.random() * opaDialogues.length)];
      bubbleOpa.textContent = phrase;
      bubbleOpa.classList.remove('hidden');
      bubbleOpa.classList.add('show');
      setTimeout(() => bubbleOpa.classList.remove('show'), 2200);
    }
  };

  cardOma.addEventListener('click', (e) => handleGreet('oma', e));
  cardOpa.addEventListener('click', (e) => handleGreet('opa', e));

  // Navigation
  sceneEl.querySelector('#btn-jogja-home').addEventListener('click', () => {
    sound.playPop();
    if (onBackHome) onBackHome();
  });

  sceneEl.querySelector('#btn-jogja-map').addEventListener('click', () => {
    sound.playPop();
    if (onOpenMap) onOpenMap();
  });
}
