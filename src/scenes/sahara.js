/** Ten-round African animal counting game in the Sahara savanna. */

import { gameState } from '../state.js';
import { sound } from '../audio.js';
import { animateCoinFly } from '../components/celebration.js';

const africanAnimals = [
  ['Singa', 'animal-01.png'], ['Gajah', 'animal-02.png'], ['Jerapah', 'animal-03.png'], ['Zebra', 'animal-04.png'], ['Cheetah', 'animal-05.png'],
  ['Badak', 'animal-06.png'], ['Kuda nil', 'animal-07.png'], ['Kerbau Afrika', 'animal-08.png'], ['Macan tutul', 'animal-09.png'], ['Simpanse', 'animal-10.png'],
  ['Meerkat', 'animal-11.png'], ['Burung unta', 'animal-12.png'], ['Hiena', 'animal-13.png'], ['Wildebeest', 'animal-14.png'], ['Antelop oryx', 'animal-15.png'],
  ['Babi hutan Afrika', 'animal-16.png'], ['Buaya', 'animal-17.png'], ['Burung sekretaris', 'animal-18.png'], ['Kudu', 'animal-19.png'], ['Anjing liar Afrika', 'animal-20.png']
].map(([name, file], index) => ({ name, image: `public/assets/sahara/animals/${file}`, id: index }));

const animalSlots = {
  1: [[50, 54]],
  2: [[34, 54], [66, 54]],
  3: [[25, 50], [50, 58], [75, 50]],
  4: [[31, 36], [69, 36], [31, 70], [69, 70]],
  5: [[50, 28], [25, 49], [75, 49], [37, 76], [63, 76]]
};

function shuffled(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function renderSaharaScene(container, { onBackHome, onOpenMap }) {
  const sceneEl = document.createElement('div');
  sceneEl.className = 'scene scene-destination scene-sahara';
  sceneEl.innerHTML = `
    <div class="sahara-backdrop" aria-hidden="true"></div>
    <div class="sahara-shade" aria-hidden="true"></div>
    <header class="sahara-hud">
      <div class="sahara-location-pill">🌍 Gurun Sahara · Afrika</div>
      <div class="sahara-progress-pill">Soal <strong id="sahara-round">1</strong> / 10</div>
      <div class="sahara-score-pill">🪙 Koin didapat: <strong id="sahara-score">0</strong></div>
      <button class="sahara-exit" id="sahara-exit" type="button">🏡 Selesai</button>
    </header>

    <main class="sahara-game-layout">
      <section class="sahara-herd-panel" aria-label="Gambar hewan untuk dihitung">
        <div class="sahara-game-heading">
          <span class="sahara-sun-badge" aria-hidden="true">☀️</span>
          <div><h1>Safari Hitung Hewan</h1><p>Hitung hewan yang terlihat di padang savana!</p></div>
        </div>
        <div class="sahara-animal-layer" id="sahara-animal-layer" aria-live="polite" aria-label="Gambar hewan Afrika"></div>
        <div class="sahara-helper">
          <img src="public/assets/characters/arabel/arabel.png" alt="Arabel" />
          <p id="sahara-helper-text">Ayo hitung bersama! Lihat baik-baik, ada berapa hewan? 🐾</p>
        </div>
      </section>

      <aside class="sahara-answer-panel">
        <span class="sahara-question-kicker">Pertanyaan <strong id="sahara-question-number">1</strong> dari 10</span>
        <h2>Ada berapa hewan?</h2>
        <p>Pilih satu angka yang benar.</p>
        <div class="sahara-choices" id="sahara-choices" role="group" aria-label="Pilihan jumlah hewan"></div>
        <div class="sahara-answer-note">Jawaban benar mendapat 1 koin ✨</div>
      </aside>
    </main>

    <section class="sahara-result hidden" id="sahara-result" role="dialog" aria-modal="true" aria-labelledby="sahara-result-title">
      <div class="sahara-result-card bounce-in">
        <div class="sahara-result-art">🦁 🐘 🦒</div>
        <h2 id="sahara-result-title">Safari selesai!</h2>
        <p id="sahara-result-copy"></p>
        <div class="sahara-result-coins"><span>🪙</span><strong id="sahara-result-coins">0 koin</strong><small>berhasil dikumpulkan</small></div>
        <p class="sahara-total-coins">Total koin Arabel: <strong id="sahara-total-coins">0</strong> 🪙</p>
        <div class="sahara-result-actions">
          <button class="btn btn-secondary btn-large" id="sahara-replay" type="button">Main lagi 🐾</button>
          <button class="btn btn-primary btn-large" id="sahara-map" type="button">Pilih destinasi 🗺️</button>
          <button class="btn btn-primary btn-large" id="sahara-home" type="button">Pulang ke Cisauk 🏡</button>
        </div>
      </div>
    </section>
  `;

  container.innerHTML = '';
  container.appendChild(sceneEl);

  const roundEl = sceneEl.querySelector('#sahara-round');
  const questionNumberEl = sceneEl.querySelector('#sahara-question-number');
  const scoreEl = sceneEl.querySelector('#sahara-score');
  const animalLayer = sceneEl.querySelector('#sahara-animal-layer');
  const helperText = sceneEl.querySelector('#sahara-helper-text');
  const choicesEl = sceneEl.querySelector('#sahara-choices');
  const resultEl = sceneEl.querySelector('#sahara-result');
  let roundIndex = 0;
  let correctAnswers = 0;
  let currentAnswer = 0;
  let isAnswered = false;
  let answerTimeout = null;
  let animalQueue = shuffled(africanAnimals);
  let animalCursor = 0;

  function nextAnimal() {
    if (animalCursor >= animalQueue.length) {
      animalQueue = shuffled(africanAnimals);
      animalCursor = 0;
    }
    const animal = animalQueue[animalCursor];
    animalCursor += 1;
    return animal;
  }

  function renderChoices() {
    const options = new Set([currentAnswer]);
    while (options.size < 4) options.add(Math.floor(Math.random() * 10) + 1);
    choicesEl.innerHTML = '';
    shuffled([...options]).forEach(number => {
      const choice = document.createElement('button');
      choice.className = 'sahara-choice';
      choice.type = 'button';
      choice.textContent = String(number);
      choice.setAttribute('aria-label', `${number} hewan`);
      choice.addEventListener('click', () => answerQuestion(choice, number));
      choicesEl.appendChild(choice);
    });
  }

  function renderQuestion() {
    isAnswered = false;
    const count = Math.floor(Math.random() * 5) + 1;
    currentAnswer = count;
    roundEl.textContent = String(roundIndex + 1);
    questionNumberEl.textContent = String(roundIndex + 1);
    helperText.textContent = 'Ayo hitung bersama! Lihat baik-baik, ada berapa hewan? 🐾';
    animalLayer.innerHTML = '';
    animalLayer.dataset.count = String(count);
    const herd = Array.from({ length: count }, () => nextAnimal());
    const slots = shuffled(animalSlots[count]);
    herd.forEach((animal, index) => {
      const image = document.createElement('img');
      image.className = 'sahara-animal-sprite';
      image.src = animal.image;
      image.alt = animal.name;
      image.draggable = false;
      const [left, top] = slots[index];
      image.style.left = `${left + (Math.random() * 4 - 2)}%`;
      image.style.top = `${top + (Math.random() * 4 - 2)}%`;
      image.style.setProperty('--animal-delay', `${Math.random() * -1.6}s`);
      animalLayer.appendChild(image);
    });
    renderChoices();
  }

  function answerQuestion(tappedChoice, chosenNumber) {
    if (isAnswered) return;
    isAnswered = true;
    const allChoices = [...choicesEl.querySelectorAll('.sahara-choice')];
    allChoices.forEach(choice => { choice.disabled = true; });
    if (chosenNumber === currentAnswer) {
      tappedChoice.classList.add('is-correct');
      helperText.textContent = `Benar! Ada ${currentAnswer} hewan. Kamu dapat 1 koin! 🌟`;
      correctAnswers += 1;
      gameState.addCoins(1);
      scoreEl.textContent = String(correctAnswers);
      sound.playVictory();
      const rect = tappedChoice.getBoundingClientRect();
      animateCoinFly(rect.left + rect.width / 2, rect.top + rect.height / 2);
    } else {
      tappedChoice.classList.add('is-wrong');
      allChoices.find(choice => Number(choice.textContent) === currentAnswer)?.classList.add('is-correct');
      helperText.textContent = `Hampir benar! Di gambar ada ${currentAnswer} hewan. Coba soal berikutnya! 💛`;
      sound.playPop();
    }

    answerTimeout = window.setTimeout(() => {
      roundIndex += 1;
      if (roundIndex >= 10) finishGame();
      else renderQuestion();
    }, 1550);
  }

  function finishGame() {
    resultEl.querySelector('#sahara-result-copy').textContent = `Arabel menjawab benar ${correctAnswers} dari 10 soal dan mengumpulkan ${correctAnswers} koin.`;
    resultEl.querySelector('#sahara-result-coins').textContent = `${correctAnswers} koin`;
    resultEl.querySelector('#sahara-total-coins').textContent = String(gameState.getCoins());
    resultEl.classList.remove('hidden');
    sound.playVictory();
  }

  function startAgain() {
    if (answerTimeout !== null) window.clearTimeout(answerTimeout);
    answerTimeout = null;
    roundIndex = 0;
    correctAnswers = 0;
    animalQueue = shuffled(africanAnimals);
    animalCursor = 0;
    scoreEl.textContent = '0';
    resultEl.classList.add('hidden');
    renderQuestion();
  }

  sceneEl.querySelector('#sahara-exit').addEventListener('click', () => { sound.playPop(); onBackHome?.(); });
  sceneEl.querySelector('#sahara-home').addEventListener('click', () => { sound.playPop(); onBackHome?.(); });
  sceneEl.querySelector('#sahara-map').addEventListener('click', () => { sound.playPop(); onOpenMap?.(); });
  sceneEl.querySelector('#sahara-replay').addEventListener('click', () => { sound.playPop(); startAgain(); });

  const observer = new MutationObserver(() => {
    if (sceneEl.isConnected) return;
    if (answerTimeout !== null) window.clearTimeout(answerTimeout);
    observer.disconnect();
  });
  observer.observe(container, { childList: true });
  renderQuestion();
}
