/**
 * Scene: Magelang, Jawa Tengah - Fruit Counting with Kungbah & Titut
 * Specification:
 * - Background: Magelang.png
 * - Kungbah and Titut narration when clicked: invitation to count fruits on trees.
 * - 3 trees in randomized order: Apple Tree (10), Orange Tree (7), Mango Tree (6).
 * - Layout:
 *   - Left 1/3: Tree fades in rising from bottom to top.
 *   - Center 1/3: Kungbah, Arabel, Titut (Arabel positioned between them).
 *   - Right 1/3: 4 white boxes with numbers 1-10 (1 correct, 3 random distractors).
 * - Feedback:
 *   - Correct: Tapped box turns green.
 *   - Incorrect: Tapped box turns red, correct box turns green.
 * - Summary reward modal with "Main Lagi" or "Kembali".
 */

import { gameState } from '../state.js';
import { sound } from '../audio.js';
import { animateCoinFly } from '../components/celebration.js';

export function renderMagelangScene(container, { onBackHome, onOpenMap }) {
  const sceneEl = document.createElement('div');
  sceneEl.className = 'scene scene-destination scene-magelang';

  sceneEl.innerHTML = `
    <!-- Background Image -->
    <div class="scene-bg" style="background-image: url('public/assets/backgrounds/magelang.png');">
      <div class="dest-overlay-gradient"></div>
    </div>

    <!-- PHASE 1: Intro Scene with Kungbah & Titut -->
    <div class="magelang-intro-view" id="magelang-intro-view">
      <div class="dest-location-banner">
        <span class="location-badge">📍 Magelang, Jawa Tengah</span>
        <h2>Kebun Buah Kungbah & Titut</h2>
        <p class="intro-instruction">Ketuk Kungbah dan Titut untuk menyapa mereka! 🌸</p>
      </div>

      <!-- 2-Column Split: 3/5 Left (Kungbah & Titut), 2/5 Right (Start Counting Button) -->
      <div class="magelang-intro-layout">
        <!-- Left 3/5: Kungbah & Titut (Larger & Clear) -->
        <div class="magelang-intro-left">
          <div class="grandparents-intro-cluster">
            <!-- Kungbah -->
            <div class="grandparent-card fade-in-up" id="card-kungbah">
              <img src="public/assets/characters/magelang/kungbah.png" alt="Kungbah" />
              <span class="cousin-name-tag">Kungbah</span>
              <div class="cousin-bubble hidden" id="bubble-kungbah">
                Halo Arabel cucuku sayang! Ayo bantu Kungbah menghitung buah di pohon! 🍎
              </div>
            </div>

            <!-- Titut -->
            <div class="grandparent-card fade-in-up delay-1" id="card-titut">
              <img src="public/assets/characters/magelang/titit.png" alt="Titut" />
              <span class="cousin-name-tag">Titut</span>
              <div class="cousin-bubble hidden" id="bubble-titut">
                Eyang kangen sekali! Ada pohon apel, jeruk, dan mangga lebat sekali lho! 🍊
              </div>
            </div>
          </div>
        </div>

        <!-- Right 2/5: Action Zone (Start Counting Button) -->
        <div class="magelang-intro-right">
          <div class="magelang-action-box bounce-in">
            <div class="action-fruit-decor">🍎 🍊 🥭</div>
            <h3>Kebun Buah Eyang</h3>
            <p>Bantu Kungbah & Titut menghitung buah-buahan segar di pohon!</p>
            <button class="btn btn-primary btn-large btn-start-counting" id="btn-start-counting">
              <span>🌳 Mulai Hitung Buah! ▶</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- PHASE 2: Counting Game View -->
    <div class="magelang-counting-view hidden" id="magelang-counting-view">
      <div class="counting-top-bar">
        <button class="btn btn-exit-game" id="btn-exit-magelang">
          <span>❌ Selesai</span>
        </button>
        <div class="tree-round-badge">
          Pohon: <strong id="tree-round-num">1</strong> / 3
        </div>
        <div class="tree-question-badge" id="tree-question-text">
          Berapa jumlah buah apel di pohon? 🍎
        </div>
      </div>

      <!-- 3-Column Layout: Left 1/3 Tree, Center 1/3 Family, Right 1/3 Choices -->
      <div class="counting-stage-grid">
        <!-- Left 1/3: Tree Rising from Bottom -->
        <div class="col-tree-left" id="tree-left-col">
          <div class="tree-container-box">
            <img 
              src="public/assets/items/tree-apple.png" 
              class="active-tree-img tree-rise-up" 
              id="active-tree-img" 
              alt="Pohon Buah" 
            />
            <div class="tree-name-tag" id="tree-name-tag">Pohon Apel (10 Buah)</div>
          </div>
        </div>

        <!-- Center 1/3: Kungbah, Arabel, Titut (Arabel in between) -->
        <div class="col-family-center">
          <div class="trio-family-cluster">
            <div class="trio-char char-trio-kungbah">
              <img src="public/assets/characters/magelang/kungbah.png" alt="Kungbah" />
              <div class="trio-label">Kungbah</div>
            </div>

            <div class="trio-char char-trio-arabel">
              <img src="public/assets/characters/arabel/arabel.png" alt="Arabel" class="gentle-float" />
              <div class="trio-speech-bubble" id="arabel-trio-bubble">Berapa ya buahnya? 🤔</div>
              <div class="trio-label">Arabel</div>
            </div>

            <div class="trio-char char-trio-titut">
              <img src="public/assets/characters/magelang/titit.png" alt="Titut" />
              <div class="trio-label">Titut</div>
            </div>
          </div>
        </div>

        <!-- Right 1/3: 4 Choice Boxes with Numbers -->
        <div class="col-choices-right">
          <div class="choices-instruction">Pilih Angka yang Benar:</div>
          <div class="number-boxes-grid" id="choices-grid">
            <!-- 4 White boxes will be rendered dynamically -->
          </div>
        </div>
      </div>
    </div>

    <!-- Counting Summary Modal -->
    <div class="game-result-modal hidden" id="magelang-summary-modal">
      <div class="result-card bounce-in">
        <div class="result-star-burst">🍎 🍊 🥭</div>
        <img src="public/assets/items/tree-apple.png" class="result-reward-img" alt="Pohon" />
        <h2 class="result-title">Pintar Menghitung Buah! 🌟</h2>
        <p class="result-subtitle">Semua buah apel, jeruk, dan mangga berhasil dihitung bersama Kungbah & Titut!</p>
        
        <div class="result-coins-won">
          <img src="public/assets/items/coin.svg" alt="Koin" />
          <span id="magelang-coins-total">+15 Koin</span>
        </div>

        <div class="result-actions">
          <button class="btn btn-replay" id="btn-magelang-replay">
            <span>🔄 Main Lagi</span>
          </button>
          <button class="btn btn-other-game" id="btn-magelang-home">
            <span>🏡 Ke Cisauk</span>
          </button>
          <button class="btn btn-primary" id="btn-magelang-map">
            <span>🗺️ Ke Peta</span>
          </button>
        </div>
      </div>
    </div>
  `;

  container.innerHTML = '';
  container.appendChild(sceneEl);

  // References
  const introView = sceneEl.querySelector('#magelang-intro-view');
  const countingView = sceneEl.querySelector('#magelang-counting-view');
  const btnStart = sceneEl.querySelector('#btn-start-counting');
  const summaryModal = sceneEl.querySelector('#magelang-summary-modal');

  // Intro NPC dialogues
  const triggerIntroNpc = (bubbleId) => {
    sound.playPop();
    const bubble = sceneEl.querySelector(`#${bubbleId}`);
    if (bubble) {
      bubble.classList.remove('hidden');
      bubble.classList.add('bounce-in');
    }
  };
  sceneEl.querySelector('#card-kungbah').addEventListener('click', () => triggerIntroNpc('bubble-kungbah'));
  sceneEl.querySelector('#card-titut').addEventListener('click', () => triggerIntroNpc('bubble-titut'));

  // Start Counting Game
  btnStart.addEventListener('click', () => {
    sound.playPop();
    introView.classList.add('fade-out');
    setTimeout(() => {
      introView.classList.add('hidden');
      introView.classList.remove('fade-out');
      sceneEl.classList.add('magelang-blur-active');
      countingView.classList.remove('hidden');
      countingView.classList.add('bounce-in');
      initCountingGame();
    }, 350);
  });

  // ==========================================================================
  // COUNTING GAME LOGIC
  // ==========================================================================
  const treeDefinitions = [
    {
      id: 'apple',
      name: 'Pohon Apel',
      fruitName: 'apel',
      img: 'public/assets/items/tree-apple.png',
      correctAnswer: 10,
      questionText: 'Berapa jumlah buah apel di pohon? 🍎'
    },
    {
      id: 'orange',
      name: 'Pohon Jeruk',
      fruitName: 'jeruk',
      img: 'public/assets/items/tree-orange.png',
      correctAnswer: 7,
      questionText: 'Berapa jumlah buah jeruk di pohon? 🍊'
    },
    {
      id: 'mango',
      name: 'Pohon Mangga',
      fruitName: 'mangga',
      img: 'public/assets/items/tree-mango.png',
      correctAnswer: 6,
      questionText: 'Berapa jumlah buah mangga di pohon? 🥭'
    }
  ];

  let currentTreeIndex = 0;
  let randomizedTrees = [];
  let isAnswered = false;

  const roundNumDisplay = sceneEl.querySelector('#tree-round-num');
  const questionTextDisplay = sceneEl.querySelector('#tree-question-text');
  const treeImg = sceneEl.querySelector('#active-tree-img');
  const treeNameTag = sceneEl.querySelector('#tree-name-tag');
  const arabelSpeech = sceneEl.querySelector('#arabel-trio-bubble');
  const choicesGrid = sceneEl.querySelector('#choices-grid');

  function initCountingGame() {
    currentTreeIndex = 0;
    summaryModal.classList.add('hidden');
    // Randomize tree sequence on each new game
    randomizedTrees = [...treeDefinitions].sort(() => Math.random() - 0.5);
    loadCurrentTree();
  }

  function loadCurrentTree() {
    isAnswered = false;
    const tree = randomizedTrees[currentTreeIndex];

    roundNumDisplay.textContent = currentTreeIndex + 1;
    questionTextDisplay.textContent = tree.questionText;
    treeNameTag.textContent = `${tree.name}`;
    arabelSpeech.textContent = `Ayo hitung buah ${tree.fruitName}nya! ✨`;

    // Re-trigger tree rise-up animation
    treeImg.classList.remove('tree-rise-up');
    void treeImg.offsetWidth;
    treeImg.src = tree.img;
    treeImg.classList.add('tree-rise-up');

    // Generate 4 choice numbers between 1 and 10
    const correct = tree.correctAnswer;
    const distractors = new Set();
    while (distractors.size < 3) {
      const num = Math.floor(Math.random() * 10) + 1;
      if (num !== correct) {
        distractors.add(num);
      }
    }
    const choices = [correct, ...distractors].sort(() => Math.random() - 0.5);

    // Render choice boxes
    choicesGrid.innerHTML = '';
    choices.forEach((num) => {
      const box = document.createElement('button');
      box.className = 'choice-number-box';
      box.textContent = num;
      box.setAttribute('data-number', num);

      box.addEventListener('click', () => handleChoiceClick(box, num, correct));
      choicesGrid.appendChild(box);
    });
  }

  function handleChoiceClick(tappedBox, chosenNumber, correctAnswer) {
    if (isAnswered) return;
    isAnswered = true;

    const allBoxes = choicesGrid.querySelectorAll('.choice-number-box');

    if (chosenNumber === correctAnswer) {
      // Correct! Turn green
      sound.playVictory();
      tappedBox.classList.add('box-correct');
      arabelSpeech.textContent = `Benar sekali! Ada ${correctAnswer} buah! 🎉💖`;

      const rect = tappedBox.getBoundingClientRect();
      animateCoinFly(rect.left + 50, rect.top);
    } else {
      // Incorrect! Tapped turns red, correct turns green
      sound.playPop();
      tappedBox.classList.add('box-wrong');
      allBoxes.forEach(b => {
        if (parseInt(b.getAttribute('data-number'), 10) === correctAnswer) {
          b.classList.add('box-correct');
        }
      });
      arabelSpeech.textContent = `Hampir benar! Jawabannya ada ${correctAnswer} buah ya. 🌸`;
    }

    // Wait 2.2 seconds then next tree or finish
    setTimeout(() => {
      currentTreeIndex++;
      if (currentTreeIndex < randomizedTrees.length) {
        loadCurrentTree();
      } else {
        finishCountingGame();
      }
    }, 2200);
  }

  function finishCountingGame() {
    sound.playVictory();
    gameState.addCoins(15);

    sceneEl.querySelector('#magelang-coins-total').textContent = `+15 Koin`;
    summaryModal.classList.remove('hidden');
  }

  // Summary Modal Buttons
  sceneEl.querySelector('#btn-magelang-replay').addEventListener('click', () => {
    initCountingGame();
  });
  sceneEl.querySelector('#btn-magelang-home').addEventListener('click', () => {
    sound.playPop();
    if (onBackHome) onBackHome();
  });
  sceneEl.querySelector('#btn-magelang-map').addEventListener('click', () => {
    sound.playPop();
    if (onOpenMap) onOpenMap();
  });
  sceneEl.querySelector('#btn-exit-magelang').addEventListener('click', () => {
    sound.playPop();
    if (onBackHome) onBackHome();
  });
}
