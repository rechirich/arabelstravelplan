/**
 * Scene: Serang, Banten - Penalty Shootout with Cousins
 * Specification:
 * - 3 cousins: Gavin, Adish, Kinand fade in.
 * - Player must click each one to read their invite dialogue.
 * - Scene fades out into penalty shootout game:
 *   - Goal net: 5/8 screen width.
 *   - Goalkeeper: Gavin (fast), Adish (medium), Kinand (slow).
 *   - 3 kicks, each with a different keeper in randomized order per game.
 *   - Ball at bottom center. Player taps point in goal to shoot.
 *   - Collision check: if blocked, no coin. If goal, GOAL effect + coins!
 *   - Play again or return buttons.
 */

import { gameState } from '../state.js';
import { sound } from '../audio.js';
import { animateCoinFly } from '../components/celebration.js';

export function renderSerangScene(container, { onBackHome, onOpenMap }) {
  const sceneEl = document.createElement('div');
  sceneEl.className = 'scene scene-destination scene-serang';

  sceneEl.innerHTML = `
    <!-- Background Image -->
    <div class="scene-bg" style="background-image: url('public/assets/backgrounds/serang.png');">
      <div class="dest-overlay-gradient"></div>
    </div>

    <!-- PHASE 1: Intro Scene with 3 Cousins -->
    <div class="serang-intro-view" id="serang-intro-view">
      <div class="dest-location-banner">
        <span class="location-badge">📍 Alun-Alun Serang, Banten</span>
        <h2>Bertemu Mas Gavin, Mbak Adish, & Mas Kinand</h2>
        <p class="intro-instruction">Ketuk satu per satu sepupu untuk menyapa mereka! 💬</p>
      </div>

      <div class="cousins-intro-cluster">
        <!-- Mas Gavin -->
        <div class="cousin-card fade-in-up" id="card-gavin" data-clicked="false">
          <img src="public/assets/characters/serang/mas-gavin.png" alt="Mas Gavin" />
          <span class="cousin-name-tag">Mas Gavin</span>
          <div class="cousin-bubble hidden" id="bubble-gavin">
            Halo Arabel! Aku kiper gesit, ayo coba cetak gol ke gawangku! ⚽
          </div>
        </div>

        <!-- Mbak Adish -->
        <div class="cousin-card fade-in-up delay-1" id="card-adish" data-clicked="false">
          <img src="public/assets/characters/serang/mbak-adish.png" alt="Mbak Adish" />
          <span class="cousin-name-tag">Mbak Adish</span>
          <div class="cousin-bubble hidden" id="bubble-adish">
            Ayo Arabel, tendang bolanya yang terarah ya! Siap-siap! 🌟
          </div>
        </div>

        <!-- Mas Kinand -->
        <div class="cousin-card fade-in-up delay-2" id="card-kinand" data-clicked="false">
          <img src="public/assets/characters/serang/mas-kinand.png" alt="Mas Kinand" />
          <span class="cousin-name-tag">Mas Kinand</span>
          <div class="cousin-bubble hidden" id="bubble-kinand">
            Horeee! Mas Kinand juga mau jaga gawang! Semoga Arabel gol! 🎉
          </div>
        </div>
      </div>

      <!-- Action Zone: Start Penalty Button (Centered, never covering characters) -->
      <div class="serang-action-zone">
        <button class="btn btn-primary btn-large btn-start-penalty" id="btn-start-penalty">
          <span>⚽ Mulai Tendangan Penalti! ▶</span>
        </button>
      </div>
    </div>

    <!-- PHASE 2: Penalty Shootout Mini-Game -->
    <div class="serang-penalty-view hidden" id="serang-penalty-view">
      <div class="penalty-top-bar">
        <button class="btn btn-exit-game" id="btn-exit-penalty">
          <span>❌ Selesai</span>
        </button>
        <div class="penalty-score-pill">
          <span>Ronde: <strong id="penalty-round-num">1</strong> / 3</span>
          <span class="score-divider">|</span>
          <span>Gol: <strong id="penalty-goals-num">0</strong> ⚽</span>
        </div>
        <div class="keeper-badge" id="keeper-badge">
          Kiper: <strong id="keeper-name-display">Mas Gavin</strong>
        </div>
      </div>

      <div class="penalty-field" id="penalty-field">
        <!-- Goal Net (5/8 of screen width) -->
        <div class="goal-net-container" id="goal-container">
          <img src="public/assets/items/gawang.png" class="goal-net-img" id="goal-net-img" alt="Gawang Bola" />
          
          <!-- Moving Goalkeeper -->
          <div class="penalty-goalkeeper" id="penalty-goalkeeper">
            <img src="public/assets/characters/serang/mas-gavin.png" id="keeper-sprite-img" alt="Kiper" />
            <div class="keeper-status-bubble hidden" id="keeper-bubble">Siap! 🧤</div>
          </div>

          <!-- Clickable Target Overlay Inside Goal -->
          <div class="goal-target-plane" id="goal-target-plane" title="Ketuk di sini untuk menendang!">
            <div class="kick-aim-crosshair hidden" id="aim-crosshair">🎯</div>
          </div>
        </div>

        <!-- Ball at Bottom Center -->
        <div class="penalty-ball-spot" id="ball-spot">
          <img src="public/assets/items/bola.png" class="penalty-ball-img" id="penalty-ball" alt="Bola Sepak" />
          <div class="tap-hint-pulse">Ketuk gawang untuk menendang bola! 👆⚽</div>
        </div>

        <!-- Big Celebration Banner on Goal or Saved -->
        <div class="kick-result-banner hidden" id="kick-result-banner">
          <h2 id="kick-result-text">GOOOOL!! ⚽🎉</h2>
        </div>
      </div>
    </div>

    <!-- Penalty Summary Modal -->
    <div class="game-result-modal hidden" id="penalty-summary-modal">
      <div class="result-card bounce-in">
        <div class="result-star-burst">⚽ 🌟 🏆</div>
        <img src="public/assets/items/bola.png" class="result-reward-img" alt="Bola" />
        <h2 class="result-title" id="penalty-summary-title">Pertandingan Selesai! 🎉</h2>
        <p class="result-subtitle" id="penalty-summary-sub">Arabel hebat sekali bermain penalti bersama sepupu!</p>
        
        <div class="result-coins-won">
          <img src="public/assets/items/coin.svg" alt="Koin" />
          <span id="penalty-coins-total">+15 Koin</span>
        </div>

        <div class="result-actions">
          <button class="btn btn-replay" id="btn-penalty-replay">
            <span>🔄 Main Lagi</span>
          </button>
          <button class="btn btn-other-game" id="btn-penalty-return">
            <span>🏡 Ke Cisauk</span>
          </button>
          <button class="btn btn-primary" id="btn-penalty-map">
            <span>🗺️ Ke Peta</span>
          </button>
        </div>
      </div>
    </div>
  `;

  container.innerHTML = '';
  container.appendChild(sceneEl);

  // References
  const introView = sceneEl.querySelector('#serang-intro-view');
  const penaltyView = sceneEl.querySelector('#serang-penalty-view');
  const btnStartPenalty = sceneEl.querySelector('#btn-start-penalty');
  const summaryModal = sceneEl.querySelector('#penalty-summary-modal');

  // Cousin Intro Click logic
  const cards = [
    { card: sceneEl.querySelector('#card-gavin'), bubble: sceneEl.querySelector('#bubble-gavin') },
    { card: sceneEl.querySelector('#card-adish'), bubble: sceneEl.querySelector('#bubble-adish') },
    { card: sceneEl.querySelector('#card-kinand'), bubble: sceneEl.querySelector('#bubble-kinand') }
  ];

  let clickedCount = 0;
  cards.forEach(({ card, bubble }) => {
    card.addEventListener('click', () => {
      sound.playPop();
      bubble.classList.remove('hidden');
      bubble.classList.add('bounce-in');
      if (card.getAttribute('data-clicked') === 'false') {
        card.setAttribute('data-clicked', 'true');
        card.classList.add('card-checked');
        clickedCount++;
      }

      if (clickedCount >= 3) {
        btnStartPenalty.classList.remove('hidden');
        btnStartPenalty.classList.add('bounce-in');
      }
    });
  });

  // Start Penalty Shootout
  btnStartPenalty.addEventListener('click', () => {
    sound.playPop();
    introView.classList.add('fade-out');
    setTimeout(() => {
      introView.classList.add('hidden');
      introView.classList.remove('fade-out');
      penaltyView.classList.remove('hidden');
      penaltyView.classList.add('bounce-in');
      initPenaltyGame();
    }, 350);
  });

  // ==========================================================================
  // PENALTY GAME LOGIC
  // ==========================================================================
  const keepersData = [
    {
      id: 'gavin',
      name: 'Mas Gavin',
      img: 'public/assets/characters/serang/mas-gavin.png',
      speedClass: 'keeper-fast',
      speedMs: 1800
    },
    {
      id: 'adish',
      name: 'Mbak Adish',
      img: 'public/assets/characters/serang/mbak-adish.png',
      speedClass: 'keeper-medium',
      speedMs: 2800
    },
    {
      id: 'kinand',
      name: 'Mas Kinand',
      img: 'public/assets/characters/serang/mas-kinand.png',
      speedClass: 'keeper-slow',
      speedMs: 4000
    }
  ];

  let currentKickIndex = 0;
  let randomizedKeepers = [];
  let goalsScored = 0;
  let isKicking = false;

  const roundNumDisplay = sceneEl.querySelector('#penalty-round-num');
  const goalsNumDisplay = sceneEl.querySelector('#penalty-goals-num');
  const keeperNameDisplay = sceneEl.querySelector('#keeper-name-display');
  const keeperSprite = sceneEl.querySelector('#penalty-goalkeeper');
  const keeperImg = sceneEl.querySelector('#keeper-sprite-img');
  const ballEl = sceneEl.querySelector('#penalty-ball');
  const targetPlane = sceneEl.querySelector('#goal-target-plane');
  const crosshair = sceneEl.querySelector('#aim-crosshair');
  const resultBanner = sceneEl.querySelector('#kick-result-banner');
  const resultText = sceneEl.querySelector('#kick-result-text');

  function initPenaltyGame() {
    currentKickIndex = 0;
    goalsScored = 0;
    goalsNumDisplay.textContent = '0';
    summaryModal.classList.add('hidden');

    // Shuffle keepers so all 3 play once in random order
    randomizedKeepers = [...keepersData].sort(() => Math.random() - 0.5);
    setupKickRound();
  }

  function setupKickRound() {
    isKicking = false;
    const currentKeeper = randomizedKeepers[currentKickIndex];
    roundNumDisplay.textContent = currentKickIndex + 1;
    keeperNameDisplay.textContent = currentKeeper.name;
    keeperImg.src = currentKeeper.img;

    // Reset positions & animations
    ballEl.style.transform = 'none';
    ballEl.style.opacity = '1';
    crosshair.classList.add('hidden');
    resultBanner.classList.add('hidden');

    // Keeper patrol animation
    keeperSprite.className = `penalty-goalkeeper ${currentKeeper.speedClass}`;
  }

  targetPlane.addEventListener('click', (e) => {
    if (isKicking) return;
    isKicking = true;

    sound.playPop();

    // Get click position relative to goal target plane
    const planeRect = targetPlane.getBoundingClientRect();
    const ballRect = ballEl.getBoundingClientRect();

    const targetX = e.clientX;
    const targetY = e.clientY;

    // Show aim crosshair
    crosshair.style.left = `${targetX - planeRect.left}px`;
    crosshair.style.top = `${targetY - planeRect.top}px`;
    crosshair.classList.remove('hidden');

    // Animate ball flying to target
    const deltaX = targetX - (ballRect.left + ballRect.width / 2);
    const deltaY = targetY - (ballRect.top + ballRect.height / 2);

    ballEl.style.transition = 'transform 0.55s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    ballEl.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(0.48) rotate(720deg)`;

    // Check collision when ball arrives
    setTimeout(() => {
      const keeperRect = keeperSprite.getBoundingClientRect();
      const keeperCenter = keeperRect.left + keeperRect.width / 2;
      const distance = Math.abs(targetX - keeperCenter);

      // Goalkeeper collision threshold
      const isSaved = distance < (keeperRect.width * 0.42);

      resultBanner.classList.remove('hidden');

      if (isSaved) {
        // Blocked!
        sound.playPop();
        keeperSprite.classList.add('keeper-save-jump');
        resultText.textContent = `Ditepis ${randomizedKeepers[currentKickIndex].name}! 🧤`;
        resultText.style.color = '#F59E0B';
      } else {
        // GOAL!
        sound.playVictory();
        goalsScored++;
        goalsNumDisplay.textContent = goalsScored;
        resultText.textContent = 'GOOOOL!! ⚽🎉';
        resultText.style.color = '#10B981';
        keeperSprite.classList.add('keeper-miss-sad');

        const rect = targetPlane.getBoundingClientRect();
        animateCoinFly(targetX, targetY);
      }

      // Next kick or finish
      setTimeout(() => {
        currentKickIndex++;
        if (currentKickIndex < 3) {
          setupKickRound();
        } else {
          finishPenaltyGame();
        }
      }, 1900);
    }, 550);
  });

  function finishPenaltyGame() {
    sound.playVictory();

    let coinsEarned = 5; // Base participation
    if (goalsScored === 3) coinsEarned = 15;
    else if (goalsScored === 2) coinsEarned = 10;
    else if (goalsScored === 1) coinsEarned = 7;

    gameState.addCoins(coinsEarned);

    const titleEl = sceneEl.querySelector('#penalty-summary-title');
    const subEl = sceneEl.querySelector('#penalty-summary-sub');
    const totalCoinsEl = sceneEl.querySelector('#penalty-coins-total');

    titleEl.textContent = goalsScored > 0 ? `Hebat! Mencetak ${goalsScored} Gol! ⚽` : 'Pertandingan Sangat Seru! 👏';
    subEl.textContent = `Semua sepupu senang bermain bersama Arabel di Serang!`;
    totalCoinsEl.textContent = `+${coinsEarned} Koin`;

    summaryModal.classList.remove('hidden');
  }

  // Summary Modal Buttons
  sceneEl.querySelector('#btn-penalty-replay').addEventListener('click', () => {
    initPenaltyGame();
  });
  sceneEl.querySelector('#btn-penalty-return').addEventListener('click', () => {
    sound.playPop();
    if (onBackHome) onBackHome();
  });
  sceneEl.querySelector('#btn-penalty-map').addEventListener('click', () => {
    sound.playPop();
    if (onOpenMap) onOpenMap();
  });
  sceneEl.querySelector('#btn-exit-penalty').addEventListener('click', () => {
    sound.playPop();
    if (onBackHome) onBackHome();
  });
}
