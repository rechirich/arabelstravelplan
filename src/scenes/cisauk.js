/**
 * Scene: Cisauk - Arabel's Home Hub & 4 Preschool Mini-Games
 * Games:
 * 1. Cat Feeding (4 cats: 2 from left, 2 from right, Arabel in center)
 * 2. Catching Reno & Rafael (3-2-1 countdown, 10s timer, fast->medium->slow pace)
 * 3. Watering Flowers (3 flowers from bottom to center, 3 rotating watering cans)
 * 4. Finding Bu Gun (6 bushes, randomized hiding spot, coin reward based on guesses)
 * Navigation:
 * - "X" Exit button in every game
 * - Completion popup: "Main Lagi" or "Game Lain"
 * - Travel Map button at bottom-left of Cisauk hub
 */

import { CONFIG } from '../config.js';
import { gameState } from '../state.js';
import { sound } from '../audio.js';
import { animateCoinFly } from '../components/celebration.js';

export function renderCisaukScene(container, { onOpenMap }) {
  const sceneEl = document.createElement('div');
  sceneEl.className = 'scene scene-cisauk';

  sceneEl.innerHTML = `
    <!-- Background Image -->
    <div class="scene-bg" style="background-image: url('public/assets/backgrounds/rumah-cisauk.png');">
      <div class="sun-glimmer"></div>
    </div>

    <!-- Cisauk Hub View (Default) -->
    <div class="cisauk-hub" id="cisauk-hub">
      <!-- Friendly Top Banner in Yard -->
      <div class="cisauk-welcome-banner">
        <h2>🏡 Rumah Arabel di Cisauk</h2>
        <p>Pilih permainan seru untuk mengumpulkan koin liburan!</p>
      </div>

      <!-- 3-Column Cisauk Yard Layout: 2 Games Left, Family Center, 2 Games Right -->
      <div class="cisauk-yard-container">
        <!-- 2 Game Selection Cards on Left Edge -->
        <div class="cisauk-side-games side-games-left">
          <!-- Game 1: Cat Feeding (Si Telon Logo) -->
          <button class="game-select-card card-cat" id="btn-select-cat">
            <div class="card-asset-wrap">
              <img src="public/assets/characters/cisauk/si-telon.png" class="game-card-asset-icon" alt="Si Telon" />
            </div>
            <div class="card-info">
              <h3 class="card-title">Beri Makan Kucing</h3>
            </div>
          </button>

          <!-- Game 3: Watering Flowers (Alat Siram Logo) -->
          <button class="game-select-card card-water" id="btn-select-water">
            <div class="card-asset-wrap">
              <img src="public/assets/items/alat-siram.png" class="game-card-asset-icon" alt="Alat Siram" />
            </div>
            <div class="card-info">
              <h3 class="card-title">Menyiram Bunga</h3>
            </div>
          </button>
        </div>

        <!-- Center: Mama, Arabel (Center), Papa -->
        <div class="cisauk-center-family">
          <!-- Mama (Left of Arabel) -->
          <div class="npc-wrap npc-mama" id="yard-mama" title="Mama">
            <img src="public/assets/characters/cisauk/mama.png" alt="Mama" />
            <div class="speech-bubble" id="b-mama">Halo Arabel sayang! 🌸</div>
          </div>

          <!-- Arabel (Center) -->
          <div class="npc-wrap npc-arabel" id="yard-arabel" title="Arabel">
            <img src="public/assets/characters/arabel/arabel.png" alt="Arabel" class="gentle-float" />
            <div class="speech-bubble show" id="b-arabel">Ayo main bareng Arabel! ✨</div>
          </div>

          <!-- Papa (Right of Arabel) -->
          <div class="npc-wrap npc-papa" id="yard-papa" title="Papa">
            <img src="public/assets/characters/cisauk/papa.png" alt="Papa" />
            <div class="speech-bubble" id="b-papa">Arabel pintar bantu-bantu di rumah! 🚗</div>
          </div>
        </div>

        <!-- 2 Game Selection Cards on Right Edge -->
        <div class="cisauk-side-games side-games-right">
          <!-- Game 2: Tangkap Teman (Reno Logo) -->
          <button class="game-select-card card-catch" id="btn-select-catch">
            <div class="card-asset-wrap">
              <img src="public/assets/characters/cisauk/reno.png" class="game-card-asset-icon" alt="Reno" />
            </div>
            <div class="card-info">
              <h3 class="card-title">Tangkap Teman</h3>
            </div>
          </button>

          <!-- Game 4: Finding Bu Gun (Bu Gun Logo) -->
          <button class="game-select-card card-bugun" id="btn-select-bugun">
            <div class="card-asset-wrap">
              <img src="public/assets/characters/cisauk/bu-gun.png" class="game-card-asset-icon" alt="Bu Gun" />
            </div>
            <div class="card-info">
              <h3 class="card-title">Mencari Bu Gun</h3>
            </div>
          </button>
        </div>
      </div>

      <!-- Bottom-Left Map Button -->
      <div class="cisauk-bottom-dock">
        <button class="btn btn-map-portal" id="btn-cisauk-map">
          <div class="portal-icon-wrap">
            <span class="portal-icon">🗺️</span>
          </div>
          <div class="portal-text">
            <span class="portal-main">Peta Perjalanan</span>
            <span class="portal-sub">Buka destinasi liburan! 🚗✈️</span>
          </div>
        </button>
      </div>
    </div>

    <!-- Active Mini-Game Container (Mounted dynamically) -->
    <div class="minigame-viewport hidden" id="minigame-viewport"></div>

    <!-- Game Completion Modal -->
    <div class="game-result-modal hidden" id="game-result-modal">
      <div class="result-card bounce-in">
        <div class="result-star-burst">⭐ 🌟 ⭐</div>
        <div class="result-icon-wrap" id="result-icon-wrap">
          <img src="public/assets/items/coin-motion.png" class="result-reward-img" alt="Hadiah" />
        </div>
        <h2 class="result-title" id="result-title">Hebat Sekali! 🎉</h2>
        <p class="result-subtitle" id="result-subtitle">Arabel berhasil menyelesaikan permainan!</p>
        
        <div class="result-coins-won" id="result-coins-won">
          <img src="public/assets/items/coin.svg" alt="Koin" />
          <span id="result-coins-num">+10 Koin</span>
        </div>

        <div class="result-actions">
          <button class="btn btn-replay" id="btn-result-replay">
            <span>🔄 Main Lagi</span>
          </button>
          <button class="btn btn-other-game" id="btn-result-other">
            <span>🎮 Game Lain</span>
          </button>
        </div>
      </div>
    </div>
  `;

  container.innerHTML = '';
  container.appendChild(sceneEl);

  // References
  const hubEl = sceneEl.querySelector('#cisauk-hub');
  const gameViewport = sceneEl.querySelector('#minigame-viewport');
  const resultModal = sceneEl.querySelector('#game-result-modal');
  const resultTitle = sceneEl.querySelector('#result-title');
  const resultSubtitle = sceneEl.querySelector('#result-subtitle');
  const resultCoinsNum = sceneEl.querySelector('#result-coins-num');
  const btnReplay = sceneEl.querySelector('#btn-result-replay');
  const btnOther = sceneEl.querySelector('#btn-result-other');

  let activeGameId = null;

  // NPC dialogue in yard
  const triggerYardNpc = (bubbleId) => {
    sound.playPop();
    const bubble = sceneEl.querySelector(`#${bubbleId}`);
    if (bubble) {
      bubble.classList.add('show');
      setTimeout(() => bubble.classList.remove('show'), 2600);
    }
  };
  sceneEl.querySelector('#yard-mama').addEventListener('click', () => triggerYardNpc('b-mama'));
  sceneEl.querySelector('#yard-papa').addEventListener('click', () => triggerYardNpc('b-papa'));
  sceneEl.querySelector('#yard-arabel').addEventListener('click', () => triggerYardNpc('b-arabel'));

  // Open Map
  sceneEl.querySelector('#btn-cisauk-map').addEventListener('click', () => {
    sound.playPop();
    if (onOpenMap) onOpenMap();
  });

  // Launch Game
  const launchGame = (gameId) => {
    sound.playPop();
    activeGameId = gameId;
    hubEl.classList.add('hidden');
    resultModal.classList.add('hidden');
    gameViewport.classList.remove('hidden');
    gameViewport.innerHTML = '';

    switch (gameId) {
      case 'cat':
        renderCatFeedingGame();
        break;
      case 'catch':
        renderCatchFriendsGame();
        break;
      case 'water':
        renderWaterFlowersGame();
        break;
      case 'bugun':
        renderFindBuGunGame();
        break;
    }
  };

  const exitToHub = () => {
    sound.playPop();
    gameViewport.classList.add('hidden');
    gameViewport.innerHTML = '';
    resultModal.classList.add('hidden');
    hubEl.classList.remove('hidden');
    activeGameId = null;
  };

  const showCompletion = ({ title, subtitle, coinsWon, iconSrc }) => {
    sound.playVictory();
    gameState.addCoins(coinsWon);

    resultTitle.textContent = title;
    resultSubtitle.textContent = subtitle;
    resultCoinsNum.textContent = `+${coinsWon} Koin`;

    const iconWrap = sceneEl.querySelector('#result-icon-wrap');
    if (iconSrc) {
      iconWrap.innerHTML = `<img src="${iconSrc}" class="result-reward-img" alt="Hadiah" />`;
    }

    resultModal.classList.remove('hidden');
  };

  btnReplay.addEventListener('click', () => {
    if (activeGameId) {
      launchGame(activeGameId);
    }
  });

  btnOther.addEventListener('click', () => {
    exitToHub();
  });

  // Game card triggers
  sceneEl.querySelector('#btn-select-cat').addEventListener('click', () => launchGame('cat'));
  sceneEl.querySelector('#btn-select-catch').addEventListener('click', () => launchGame('catch'));
  sceneEl.querySelector('#btn-select-water').addEventListener('click', () => launchGame('water'));
  sceneEl.querySelector('#btn-select-bugun').addEventListener('click', () => launchGame('bugun'));

  // ==========================================================================
  // GAME 1: CAT FEEDING (4 Cats: 2 Left, 2 Right, Arabel Center)
  // ==========================================================================
  function renderCatFeedingGame() {
    const gameContainer = document.createElement('div');
    gameContainer.className = 'minigame-screen game-cat-feeding';

    gameContainer.innerHTML = `
      <div class="game-header-bar">
        <button class="btn btn-exit-game" id="btn-exit-cat" title="Keluar">
          <span>❌ Keluar</span>
        </button>
        <div class="game-instruction-badge">
          🐱 Beri makan 4 kucing yang datang berkunjung!
        </div>
        <div class="game-progress-badge" id="cat-progress-badge">0 / 4 Kucing Kenyang</div>
      </div>

      <div class="cat-game-stage">
        <!-- Left 1/3: 2 Cats -->
        <div class="cats-left-col">
          <div class="cat-feed-slot" id="slot-cat-telon" data-fed="false">
            <div class="cat-bubble" id="bubble-cat-telon">Ngeong! Lapaar~ 🐾</div>
            <img src="public/assets/characters/cisauk/si-telon.png" class="cat-feed-sprite walk-in-left" alt="Si Telon" />
            <button class="btn btn-feed-bowl" id="btn-feed-telon">
              <img src="public/assets/items/cat-bowl.svg" alt="Mangkuk Makanan" />
              <span>Beri Makan</span>
            </button>
          </div>

          <div class="cat-feed-slot" id="slot-cat-gemoy" data-fed="false">
            <div class="cat-bubble" id="bubble-cat-gemoy">Purrr! Mau ikan! 🐟</div>
            <img src="public/assets/characters/cisauk/si-gemoy.png" class="cat-feed-sprite walk-in-left delay-1" alt="Si Gemoy" />
            <button class="btn btn-feed-bowl" id="btn-feed-gemoy">
              <img src="public/assets/items/cat-bowl.svg" alt="Mangkuk Makanan" />
              <span>Beri Makan</span>
            </button>
          </div>
        </div>

        <!-- Center 1/3: Arabel -->
        <div class="cats-center-col">
          <div class="arabel-feed-master">
            <img src="public/assets/characters/arabel/arabel.png" class="arabel-feed-img gentle-float" alt="Arabel" />
            <div class="arabel-feed-speech">Makan yang kenyang ya manis! 💖</div>
          </div>
        </div>

        <!-- Right 1/3: 2 Cats -->
        <div class="cats-right-col">
          <div class="cat-feed-slot" id="slot-cat-telin" data-fed="false">
            <div class="cat-bubble" id="bubble-cat-telin">Meong! Terima kasih! 🌸</div>
            <img src="public/assets/characters/cisauk/si-telin.png" class="cat-feed-sprite walk-in-right" alt="Si Telin" />
            <button class="btn btn-feed-bowl" id="btn-feed-telin">
              <img src="public/assets/items/cat-bowl.svg" alt="Mangkuk Makanan" />
              <span>Beri Makan</span>
            </button>
          </div>

          <div class="cat-feed-slot" id="slot-cat-black" data-fed="false">
            <div class="cat-bubble" id="bubble-cat-black">Nyam! Enak sekali! ✨</div>
            <img src="public/assets/characters/cisauk/si-black.png" class="cat-feed-sprite walk-in-right delay-1" alt="Si Black" />
            <button class="btn btn-feed-bowl" id="btn-feed-black">
              <img src="public/assets/items/cat-bowl.svg" alt="Mangkuk Makanan" />
              <span>Beri Makan</span>
            </button>
          </div>
        </div>
      </div>
    `;

    gameViewport.appendChild(gameContainer);

    gameContainer.querySelector('#btn-exit-cat').addEventListener('click', exitToHub);

    let fedCount = 0;
    const progressBadge = gameContainer.querySelector('#cat-progress-badge');

    const feedCat = (slotId, btnId, bubbleId) => {
      const slot = gameContainer.querySelector(`#${slotId}`);
      if (slot.getAttribute('data-fed') === 'true') return;
      slot.setAttribute('data-fed', 'true');

      sound.playPop();
      sound.playMunch();

      const btn = gameContainer.querySelector(`#${btnId}`);
      btn.classList.add('fed-active');
      btn.innerHTML = `<span>Nyam Nyam! 🐟</span>`;

      const catImg = slot.querySelector('.cat-feed-sprite');
      catImg.classList.add('slide-eating');

      const bubble = gameContainer.querySelector(`#${bubbleId}`);
      bubble.classList.add('show');

      setTimeout(() => {
        sound.playMeow();
        catImg.classList.remove('slide-eating');
        catImg.classList.add('jump-joy');
      }, 500);

      fedCount++;
      progressBadge.textContent = `${fedCount} / 4 Kucing Kenyang`;

      if (fedCount >= 4) {
        setTimeout(() => {
          showCompletion({
            title: 'Hore! Semua Kucing Kenyang! 🐱💖',
            subtitle: 'Arabel sayang sekali dengan kucing-kucing Cisauk!',
            coinsWon: 10,
            iconSrc: 'public/assets/items/cat-bowl.svg'
          });
        }, 1200);
      }
    };

    gameContainer.querySelector('#btn-feed-telon').addEventListener('click', () => feedCat('slot-cat-telon', 'btn-feed-telon', 'bubble-cat-telon'));
    gameContainer.querySelector('#btn-feed-gemoy').addEventListener('click', () => feedCat('slot-cat-gemoy', 'btn-feed-gemoy', 'bubble-cat-gemoy'));
    gameContainer.querySelector('#btn-feed-telin').addEventListener('click', () => feedCat('slot-cat-telin', 'btn-feed-telin', 'bubble-cat-telin'));
    gameContainer.querySelector('#btn-feed-black').addEventListener('click', () => feedCat('slot-cat-black', 'btn-feed-black', 'bubble-cat-black'));
  }

  // ==========================================================================
  // GAME 2: CATCHING RENO & RAFAEL (3-2-1 Countdown, 10s Timer, Speed Shifts)
  // ==========================================================================
  function renderCatchFriendsGame() {
    const gameContainer = document.createElement('div');
    gameContainer.className = 'minigame-screen game-catch-friends';

    gameContainer.innerHTML = `
      <div class="game-header-bar">
        <button class="btn btn-exit-game" id="btn-exit-catch" title="Keluar">
          <span>❌ Keluar</span>
        </button>
        <div class="game-instruction-badge">
          🏃‍♂️ Ketuk Reno & Rafael untuk menangkap mereka!
        </div>
        <div class="catch-timer-badge" id="catch-timer-badge">
          ⏱️ Waktu: <strong id="timer-sec-display">10</strong> detik
        </div>
      </div>

      <!-- Playfield -->
      <div class="catch-playfield" id="catch-playfield">
        <!-- Reno Runner -->
        <div class="runner-character" id="runner-reno">
          <img src="public/assets/characters/cisauk/reno.png" alt="Reno" />
          <div class="runner-tag">Reno 🏃‍♂️</div>
          <div class="caught-cheer hidden" id="cheer-reno">Tertangkap! 🎉</div>
        </div>

        <!-- Rafael Runner -->
        <div class="runner-character" id="runner-rafael">
          <img src="public/assets/characters/cisauk/rafael.png" alt="Rafael" />
          <div class="runner-tag">Rafael 🏃‍♂️</div>
          <div class="caught-cheer hidden" id="cheer-rafael">Tertangkap! 🎉</div>
        </div>
      </div>

      <!-- Countdown Overlay 3-2-1 -->
      <div class="countdown-overlay" id="countdown-overlay">
        <div class="countdown-number bounce-in" id="countdown-text">3</div>
      </div>
    `;

    gameViewport.appendChild(gameContainer);

    gameContainer.querySelector('#btn-exit-catch').addEventListener('click', () => {
      clearInterval(timerInterval);
      cancelAnimationFrame(animFrameId);
      exitToHub();
    });

    const overlay = gameContainer.querySelector('#countdown-overlay');
    const cdText = gameContainer.querySelector('#countdown-text');
    const timerDisplay = gameContainer.querySelector('#timer-sec-display');
    const runnerReno = gameContainer.querySelector('#runner-reno');
    const runnerRafael = gameContainer.querySelector('#runner-rafael');
    const cheerReno = gameContainer.querySelector('#cheer-reno');
    const cheerRafael = gameContainer.querySelector('#cheer-rafael');

    let renoCaught = false;
    let rafaelCaught = false;
    let timeLeft = 10;
    let timerInterval = null;
    let animFrameId = null;

    // Movement physics
    const field = gameContainer.querySelector('#catch-playfield');
    let renoX = 100, renoY = 150, renoVx = 7, renoVy = 3;
    let rafaelX = 400, rafaelY = 250, rafaelVx = -6, rafaelVy = -3.5;

    // Countdown 3, 2, 1, Mulai!
    let count = 3;
    sound.playPop();
    const cdInterval = setInterval(() => {
      count--;
      if (count > 0) {
        sound.playPop();
        cdText.textContent = count;
        cdText.classList.remove('bounce-in');
        void cdText.offsetWidth; // force reflow
        cdText.classList.add('bounce-in');
      } else if (count === 0) {
        sound.playCarHonk();
        cdText.textContent = "LARI! 🏃💨";
      } else {
        clearInterval(cdInterval);
        overlay.classList.add('fade-out');
        setTimeout(() => overlay.remove(), 300);
        startGameplay();
      }
    }, 800);

    function startGameplay() {
      // Main 10s Timer
      timerInterval = setInterval(() => {
        timeLeft--;
        timerDisplay.textContent = timeLeft;

        if (timeLeft <= 0) {
          endGame();
        }
      }, 1000);

      // Running animation loop
      function loop() {
        const bounds = field.getBoundingClientRect();
        const maxX = Math.max(100, bounds.width - 140);
        const maxY = Math.max(100, bounds.height - 180);

        // Dynamic pace over 10s: fast (10-7s), medium (7-3s), slow (3-0s)
        let speedFactor = 1.0;
        if (timeLeft > 7) {
          speedFactor = 1.35; // Fast
        } else if (timeLeft > 3) {
          speedFactor = 0.85; // Medium
        } else {
          speedFactor = 0.45; // Slow
        }

        // Update Reno
        if (!renoCaught) {
          renoX += renoVx * speedFactor;
          renoY += renoVy * speedFactor;
          if (renoX <= 20 || renoX >= maxX) {
            renoVx *= -1;
            runnerReno.style.transform = renoVx > 0 ? 'scaleX(1)' : 'scaleX(-1)';
          }
          if (renoY <= 20 || renoY >= maxY) renoVy *= -1;
          runnerReno.style.left = `${renoX}px`;
          runnerReno.style.top = `${renoY}px`;
        }

        // Update Rafael
        if (!rafaelCaught) {
          rafaelX += rafaelVx * speedFactor;
          rafaelY += rafaelVy * speedFactor;
          if (rafaelX <= 20 || rafaelX >= maxX) {
            rafaelVx *= -1;
            runnerRafael.style.transform = rafaelVx > 0 ? 'scaleX(1)' : 'scaleX(-1)';
          }
          if (rafaelY <= 20 || rafaelY >= maxY) rafaelVy *= -1;
          runnerRafael.style.left = `${rafaelX}px`;
          runnerRafael.style.top = `${rafaelY}px`;
        }

        if (timeLeft > 0 && (!renoCaught || !rafaelCaught)) {
          animFrameId = requestAnimationFrame(loop);
        }
      }

      animFrameId = requestAnimationFrame(loop);
    }

    // Catch handlers
    runnerReno.addEventListener('click', (e) => {
      if (renoCaught) return;
      renoCaught = true;
      sound.playVictory();
      cheerReno.classList.remove('hidden');
      runnerReno.classList.add('caught-pulse');

      if (renoCaught && rafaelCaught) {
        endGame();
      }
    });

    runnerRafael.addEventListener('click', (e) => {
      if (rafaelCaught) return;
      rafaelCaught = true;
      sound.playVictory();
      cheerRafael.classList.remove('hidden');
      runnerRafael.classList.add('caught-pulse');

      if (renoCaught && rafaelCaught) {
        endGame();
      }
    });

    function endGame() {
      clearInterval(timerInterval);
      cancelAnimationFrame(animFrameId);

      setTimeout(() => {
        const totalCaught = (renoCaught ? 1 : 0) + (rafaelCaught ? 1 : 0);
        if (totalCaught === 2) {
          showCompletion({
            title: 'Luar Biasa! Keduanya Tertangkap! 🏃‍♂️💨',
            subtitle: 'Arabel lincah sekali menangkap Reno & Rafael! Bonus koin 2X lipat!',
            coinsWon: 10,
            iconSrc: 'public/assets/characters/cisauk/reno.png'
          });
        } else if (totalCaught === 1) {
          showCompletion({
            title: 'Hebat! Berhasil Menangkap 1 Teman! 🌟',
            subtitle: renoCaught ? 'Reno tertangkap! Seru sekali bermain kejar-kejaran!' : 'Rafael tertangkap! Seru sekali bermain kejar-kejaran!',
            coinsWon: 5,
            iconSrc: 'public/assets/characters/cisauk/rafael.png'
          });
        } else {
          showCompletion({
            title: 'Hampir Kena! Lari Mereka Cepat Sekali! 💖',
            subtitle: 'Arabel sudah berusaha hebat! Tetap dapat koin ceria!',
            coinsWon: 2,
            iconSrc: 'public/assets/items/coin.svg'
          });
        }
      }, 700);
    }
  }

  // ==========================================================================
  // GAME 3: WATERING FLOWERS (3 Flowers, Rotating Watering Cans)
  // ==========================================================================
  function renderWaterFlowersGame() {
    const gameContainer = document.createElement('div');
    gameContainer.className = 'minigame-screen game-watering-flowers';

    gameContainer.innerHTML = `
      <div class="game-header-bar">
        <button class="btn btn-exit-game" id="btn-exit-water" title="Keluar">
          <span>❌ Keluar</span>
        </button>
        <div class="game-instruction-badge">
          🌸 Ketuk alat siram untuk menyiram 3 bunga cantik!
        </div>
        <div class="game-progress-badge" id="flower-progress-badge">0 / 3 Bunga Mekar</div>
      </div>

      <div class="flower-game-stage">
        <!-- Arabel on the side -->
        <div class="arabel-gardener">
          <img src="public/assets/characters/arabel/arabel.png" alt="Arabel" class="gentle-float" />
          <div class="gardener-bubble">Bunganya wangi dan segar! 🌷</div>
        </div>

        <!-- 3 Flower Columns -->
        <div class="flower-beds-row">
          <!-- Flower 1 -->
          <div class="flower-pot-unit" id="flower-unit-1" data-watered="false">
            <button class="btn btn-watering-can" id="can-1" title="Siram Bunga 1">
              <img src="public/assets/items/alat-siram.png" class="can-img" alt="Alat Siram" />
              <div class="water-drops hidden" id="drops-1">💦 💧 💦</div>
            </button>
            <div class="flower-display-wrap">
              <img src="public/assets/items/flower-1.webp" class="flower-plant rise-up-1" alt="Bunga 1" />
              <div class="flower-sparkles hidden" id="sparkle-1">✨ 🌸 ✨</div>
            </div>
            <div class="pot-base">Pot Mawar 🌹</div>
          </div>

          <!-- Flower 2 -->
          <div class="flower-pot-unit" id="flower-unit-2" data-watered="false">
            <button class="btn btn-watering-can" id="can-2" title="Siram Bunga 2">
              <img src="public/assets/items/alat-siram.png" class="can-img" alt="Alat Siram" />
              <div class="water-drops hidden" id="drops-2">💦 💧 💦</div>
            </button>
            <div class="flower-display-wrap">
              <img src="public/assets/items/flower-2.webp" class="flower-plant rise-up-2" alt="Bunga 2" />
              <div class="flower-sparkles hidden" id="sparkle-2">✨ 🌼 ✨</div>
            </div>
            <div class="pot-base">Pot Melati 🌼</div>
          </div>

          <!-- Flower 3 -->
          <div class="flower-pot-unit" id="flower-unit-3" data-watered="false">
            <button class="btn btn-watering-can" id="can-3" title="Siram Bunga 3">
              <img src="public/assets/items/alat-siram.png" class="can-img" alt="Alat Siram" />
              <div class="water-drops hidden" id="drops-3">💦 💧 💦</div>
            </button>
            <div class="flower-display-wrap">
              <img src="public/assets/items/flower-3.webp" class="flower-plant rise-up-3" alt="Bunga 3" />
              <div class="flower-sparkles hidden" id="sparkle-3">✨ 🌷 ✨</div>
            </div>
            <div class="pot-base">Pot Anggrek 🌷</div>
          </div>
        </div>
      </div>
    `;

    gameViewport.appendChild(gameContainer);
    gameContainer.querySelector('#btn-exit-water').addEventListener('click', exitToHub);

    let wateredCount = 0;
    const progressBadge = gameContainer.querySelector('#flower-progress-badge');

    const waterPlant = (idx) => {
      const unit = gameContainer.querySelector(`#flower-unit-${idx}`);
      if (unit.getAttribute('data-watered') === 'true') return;
      unit.setAttribute('data-watered', 'true');

      const can = gameContainer.querySelector(`#can-${idx}`);
      const drops = gameContainer.querySelector(`#drops-${idx}`);
      const flower = unit.querySelector('.flower-plant');
      const sparkle = gameContainer.querySelector(`#sparkle-${idx}`);

      sound.playWater();
      can.classList.add('can-tilt-pouring');
      drops.classList.remove('hidden');

      setTimeout(() => {
        sound.playPop();
        flower.classList.add('flower-bloom-big');
        sparkle.classList.remove('hidden');
      }, 500);

      setTimeout(() => {
        can.classList.remove('can-tilt-pouring');
        drops.classList.add('hidden');
      }, 1000);

      wateredCount++;
      progressBadge.textContent = `${wateredCount} / 3 Bunga Mekar`;

      if (wateredCount >= 3) {
        setTimeout(() => {
          showCompletion({
            title: 'Bunga-Bunga Mekar Indah! 🌸🌼🌷',
            subtitle: 'Halaman rumah Arabel jadi segar dan wangi!',
            coinsWon: 10,
            iconSrc: 'public/assets/items/flower-1.webp'
          });
        }, 1300);
      }
    };

    gameContainer.querySelector('#can-1').addEventListener('click', () => waterPlant(1));
    gameContainer.querySelector('#can-2').addEventListener('click', () => waterPlant(2));
    gameContainer.querySelector('#can-3').addEventListener('click', () => waterPlant(3));
  }

  // ==========================================================================
  // GAME 4: FINDING BU GUN (6 Bushes, Random Hide, Guess Scoring)
  // ==========================================================================
  function renderFindBuGunGame() {
    const gameContainer = document.createElement('div');
    gameContainer.className = 'minigame-screen game-find-bugun';

    // Randomize hiding bush (0 to 5)
    const hidingIndex = Math.floor(Math.random() * 6);
    let guessesMade = 0;
    let found = false;

    gameContainer.innerHTML = `
      <div class="game-header-bar">
        <button class="btn btn-exit-game" id="btn-exit-bugun" title="Keluar">
          <span>❌ Keluar</span>
        </button>
        <div class="game-instruction-badge">
          🔍 Di mana Bu Gun bersembunyi? Ketuk salah satu semak!
        </div>
        <div class="game-progress-badge" id="guess-counter-badge">Tebakan: 0</div>
      </div>

      <div class="bugun-game-stage">
        <!-- 6 Bushes Grid -->
        <div class="bushes-layout-grid">
          ${[1, 2, 3, 4, 5, 6].map((num, i) => `
            <div class="bush-slot" id="bush-slot-${i}" data-index="${i}">
              <!-- Hidden Bu Gun (Only in hidingIndex slot) -->
              ${i === hidingIndex ? `
                <div class="bugun-hiding-sprite hidden" id="found-bugun">
                  <img src="public/assets/characters/cisauk/bu-gun.png" alt="Bu Gun" />
                  <div class="bugun-speech-shout">Cilukba! Bu Gun ketemu! 💖</div>
                </div>
              ` : `
                <div class="zonk-surprise hidden" id="zonk-${i}">
                  <span>🌼 Hanya bunga manis!</span>
                </div>
              `}

              <!-- Clickable Bush -->
              <button class="btn-bush-interact" id="btn-bush-${i}">
                <img src="public/assets/items/bush-${num}.png" class="bush-asset-img" alt="Semak ${num}" />
                <span class="bush-number-tag">${num}</span>
              </button>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    gameViewport.appendChild(gameContainer);
    gameContainer.querySelector('#btn-exit-bugun').addEventListener('click', exitToHub);

    const guessBadge = gameContainer.querySelector('#guess-counter-badge');

    for (let i = 0; i < 6; i++) {
      const btn = gameContainer.querySelector(`#btn-bush-${i}`);
      btn.addEventListener('click', () => {
        if (found) return;
        if (btn.classList.contains('revealed')) return;

        guessesMade++;
        guessBadge.textContent = `Tebakan: ${guessesMade}`;
        btn.classList.add('revealed');

        if (i === hidingIndex) {
          // Found Bu Gun!
          found = true;
          sound.playVictory();

          const bugunSprite = gameContainer.querySelector('#found-bugun');
          bugunSprite.classList.remove('hidden');
          bugunSprite.classList.add('emerge-bugun');
          btn.classList.add('bush-cleared');

          // Coins based on number of guesses
          let coinsWon = 5;
          let feedback = 'Bu Gun ketemu! Senang sekali bermain cilukba!';
          if (guessesMade === 1) {
            coinsWon = 15; // 1st try!
            feedback = 'Hebat sekali! Sekali tebak langsung ketemu Bu Gun! ⭐';
          } else if (guessesMade <= 3) {
            coinsWon = 10;
            feedback = 'Pintar sekali! Hanya beberapa tebakan Bu Gun sudah ketemu!';
          }

          setTimeout(() => {
            showCompletion({
              title: 'Cilukba! Bu Gun Ditemukan! 💖',
              subtitle: feedback,
              coinsWon: coinsWon,
              iconSrc: 'public/assets/characters/cisauk/bu-gun.png'
            });
          }, 1400);

        } else {
          // Wrong bush
          sound.playPop();
          btn.classList.add('bush-shake-gentle');
          const zonk = gameContainer.querySelector(`#zonk-${i}`);
          if (zonk) {
            zonk.classList.remove('hidden');
            zonk.classList.add('bounce-in');
          }
        }
      });
    }
  }
}
