/** Bunaken feeding game: meet 20 sea animals during a relaxed 60-second dive. */

import { gameState } from '../state.js';
import { sound } from '../audio.js';
import { animateCoinFly } from '../components/celebration.js';

const seaCreatures = [
  ['octopus', 'Gurita'], ['turtle', 'Penyu'], ['clownfish', 'Ikan badut'], ['jellyfish', 'Ubur-ubur'], ['crab', 'Kepiting'],
  ['seahorse', 'Kuda laut'], ['starfish', 'Bintang laut'], ['dolphin', 'Lumba-lumba'], ['seal', 'Anjing laut'], ['pufferfish', 'Ikan buntal'],
  ['orca', 'Paus orca'], ['shark', 'Hiu'], ['squid', 'Cumi-cumi'], ['ray', 'Ikan pari'], ['clam', 'Kerang mutiara'],
  ['eel', 'Belut laut'], ['shrimp', 'Udang'], ['lobster', 'Lobster'], ['narwhal', 'Narwhal'], ['walrus', 'Walrus']
].map(([id, name], index) => ({ id, name, art: `public/assets/bunaken/creatures/creature-${String(index + 1).padStart(2, '0')}.png` }));

const foodReactions = ['Nyam!', 'Enak!', 'Yummy!', 'Lezat!', 'Kriuk!', 'Makasih!', 'Wah, enak!', 'Sedap!'];
const arabelReactions = ['Wah, indah sekali!', 'Lihat karang warna-warni!', 'Hai, teman laut!', 'Bunaken cantik sekali!', 'Aku suka menyelam!'];

export function renderBunakenScene(container, { onBackHome }) {
  const sceneEl = document.createElement('div');
  sceneEl.className = 'scene scene-destination scene-bunaken';
  let remainingSeconds = 60;
  let roundCoins = 0;
  let isRunning = false;
  let isFinished = false;
  let timerId = null;
  let countdownId = null;
  let frameId = null;
  let lastFrame = 0;
  let countdownValue = 3;
  const fedCreatures = new Set();
  const reactionTimeouts = new Map();

  sceneEl.innerHTML = `
    <div class="bunaken-backdrop" aria-hidden="true"></div>
    <header class="bunaken-hud">
      <div class="bunaken-location-pill">📍 Bunaken, Sulawesi Utara</div>
      <div class="bunaken-timer-pill" aria-live="polite"><span>⏱️</span><span>Sisa waktu <strong id="bunaken-time">60</strong> detik</span></div>
      <div class="bunaken-progress-pill" aria-live="polite"><span>🐠 Sudah diberi makan</span><strong><span id="bunaken-fed-count">0</span> / 20</strong></div>
    </header>

    <main class="bunaken-playfield" id="bunaken-playfield" aria-label="Area menyelam Bunaken">
      <button class="bunaken-actor bunaken-arabel-actor" id="bunaken-arabel" type="button" aria-label="Arabel sedang berenang. Ketuk untuk melihat reaksinya.">
        <img src="public/assets/bunaken/arabel-snorkeling.png" alt="Arabel sedang snorkeling" draggable="false" />
        <span class="bunaken-character-name">Arabel</span>
        <span class="bunaken-reaction" aria-live="polite"></span>
      </button>
      ${seaCreatures.map(creature => `
        <button class="bunaken-actor bunaken-creature" type="button" data-creature="${creature.id}" aria-label="Beri makan ${creature.name}" title="Beri makan ${creature.name}" aria-pressed="false">
          <img src="${creature.art}" alt="${creature.name}" draggable="false" />
          <span class="bunaken-feed-treat" aria-hidden="true">🦐</span>
          <span class="bunaken-reaction" aria-live="polite"></span>
          <span class="bunaken-fed-mark" aria-hidden="true">💚</span>
        </button>
      `).join('')}
    </main>

    <section class="bunaken-intro" id="bunaken-intro" role="dialog" aria-modal="true" aria-labelledby="bunaken-intro-title">
      <div class="bunaken-intro-card bounce-in">
        <img src="public/assets/bunaken/arabel-snorkeling.png" alt="Arabel siap menyelam" />
        <div class="bunaken-intro-copy"><span class="location-badge">🐠 Petualangan bawah laut</span><h2 id="bunaken-intro-title">Arabel siap menyelam!</h2><p>“Aku siap memberi makan teman-teman ikan di Bunaken. Ayo kita lihat terumbu karang yang cantik!”</p><button class="btn btn-primary btn-large" id="bunaken-start">Mulai Menyelam 🌊</button></div>
      </div>
    </section>

    <div class="bunaken-countdown hidden" id="bunaken-countdown" aria-live="assertive"><span id="bunaken-countdown-number">3</span><b>Bersiap menyelam!</b></div>

    <section class="bunaken-finish hidden" id="bunaken-finish" role="dialog" aria-modal="true" aria-labelledby="bunaken-finish-title">
      <div class="bunaken-finish-card bounce-in">
        <div class="bunaken-finish-art">🐠 🪸 🐢</div>
        <h2 id="bunaken-finish-title">Menyelamnya seru sekali!</h2>
        <p id="bunaken-finish-copy"></p>
        <div class="bunaken-coin-reward"><span>🪙</span><strong id="bunaken-reward-count">0 koin</strong><small>berhasil dikumpulkan</small></div>
        <p class="bunaken-total-coins">Total koin Arabel: <strong id="bunaken-total-coins">0</strong> 🪙</p>
        <div class="bunaken-finish-actions">
          <button class="btn btn-secondary btn-large" id="bunaken-again">Menyelam lagi 🐟</button>
          <button class="btn btn-primary btn-large" id="bunaken-finish-home">Pulang ke Cisauk 🏡</button>
        </div>
      </div>
    </section>
  `;

  container.innerHTML = '';
  container.appendChild(sceneEl);

  const playfield = sceneEl.querySelector('#bunaken-playfield');
  const timeEl = sceneEl.querySelector('#bunaken-time');
  const countEl = sceneEl.querySelector('#bunaken-fed-count');
  const introEl = sceneEl.querySelector('#bunaken-intro');
  const countdownEl = sceneEl.querySelector('#bunaken-countdown');
  const finishEl = sceneEl.querySelector('#bunaken-finish');
  const countdownNumberEl = sceneEl.querySelector('#bunaken-countdown-number');
  const arabelEl = sceneEl.querySelector('#bunaken-arabel');
  const creatures = [...sceneEl.querySelectorAll('.bunaken-creature')].map((element, index) => {
    const data = seaCreatures[index];
    return { element, image: element.querySelector('img'), data, x: 0, y: 0, vx: 0, vy: 0, width: 0, height: 0, directionTime: 0, facing: 1, isArabel: false, pauseUntil: 0 };
  });
  const arabelMotion = { element: arabelEl, image: arabelEl.querySelector('img'), data: { id: 'arabel' }, x: 0, y: 0, vx: 0, vy: 0, width: 0, height: 0, directionTime: 0, facing: 1, isArabel: true, pauseUntil: 0 };
  const swimmers = [arabelMotion, ...creatures];

  function stopTimers() {
    if (timerId !== null) window.clearInterval(timerId);
    if (countdownId !== null) window.clearInterval(countdownId);
    if (frameId !== null) window.cancelAnimationFrame(frameId);
    timerId = countdownId = frameId = null;
  }

  function triggerReaction(swimmer, text, duration = 1800) {
    const bubble = swimmer.element.querySelector('.bunaken-reaction');
    const previous = reactionTimeouts.get(swimmer.element);
    if (previous) window.clearTimeout(previous);
    bubble.textContent = text;
    swimmer.element.classList.add('is-reacting');
    const timeout = window.setTimeout(() => {
      swimmer.element.classList.remove('is-reacting');
      bubble.textContent = '';
      reactionTimeouts.delete(swimmer.element);
    }, duration);
    reactionTimeouts.set(swimmer.element, timeout);
  }

  function placeSwimmers() {
    const width = playfield.clientWidth;
    const height = playfield.clientHeight;
    if (!width || !height) return false;
    const columns = 5;
    const rows = 5;
    const compact = width < 650;
    swimmers.forEach((swimmer, index) => {
      swimmer.width = swimmer.isArabel ? Math.min(205, Math.max(compact ? 112 : 130, width * 0.17)) : compact ? 50 + ((index * 7) % 15) : 72 + ((index * 13) % 29);
      swimmer.height = swimmer.isArabel ? Math.min(166, Math.max(compact ? 96 : 112, height * (compact ? 0.26 : 0.36))) : compact ? 44 + ((index * 5) % 13) : 62 + ((index * 7) % 25);
      swimmer.element.style.width = `${swimmer.width}px`;
      swimmer.element.style.height = `${swimmer.height}px`;
      const col = index % columns;
      const row = Math.floor(index / columns);
      const usableW = Math.max(1, width - swimmer.width);
      const usableH = Math.max(1, height - swimmer.height);
      swimmer.x = Math.min(usableW, (col + 0.5) * width / columns - swimmer.width / 2 + (Math.random() - 0.5) * 46);
      swimmer.y = Math.min(usableH, (row + 0.5) * height / rows - swimmer.height / 2 + (Math.random() - 0.5) * 36);
      swimmer.facing = Math.random() < 0.5 ? -1 : 1;
      swimmer.directionTime = Math.random() * 2.5;
      const angle = Math.random() * Math.PI * 2;
      const speed = swimmer.isArabel ? 24 + Math.random() * 10 : 17 + Math.random() * 21;
      swimmer.vx = Math.cos(angle) * speed;
      swimmer.vy = Math.sin(angle) * speed * 0.62;
      swimmer.element.style.left = `${swimmer.x}px`;
      swimmer.element.style.top = `${swimmer.y}px`;
      swimmer.image.style.transform = `scaleX(${swimmer.facing})`;
    });
    return true;
  }

  function animateSwimmers(timestamp) {
    if (!sceneEl.isConnected || isFinished) {
      stopTimers();
      resizeObserver.disconnect();
      reactionTimeouts.forEach(timeout => window.clearTimeout(timeout));
      reactionTimeouts.clear();
      return;
    }
    if (!lastFrame) lastFrame = timestamp;
    const dt = Math.min(0.05, Math.max(0, (timestamp - lastFrame) / 1000));
    lastFrame = timestamp;
    const width = playfield.clientWidth;
    const height = playfield.clientHeight;
    swimmers.forEach(swimmer => {
      if (fedCreatures.has(swimmer.data.id) || timestamp < swimmer.pauseUntil) return;
      swimmer.directionTime -= dt;
      if (swimmer.directionTime <= 0) {
        const angle = Math.random() * Math.PI * 2;
        const speed = swimmer.isArabel ? 24 + Math.random() * 10 : 17 + Math.random() * 21;
        swimmer.vx = Math.cos(angle) * speed;
        swimmer.vy = Math.sin(angle) * speed * 0.62;
        swimmer.directionTime = 1.8 + Math.random() * 3.2;
        if (Math.abs(swimmer.vx) > 1) swimmer.facing = Math.sign(swimmer.vx);
      }
      swimmer.x += swimmer.vx * dt;
      swimmer.y += swimmer.vy * dt;
      let hitEdge = false;
      if (swimmer.x < 0) { swimmer.x = 0; swimmer.vx = Math.abs(swimmer.vx); hitEdge = true; }
      if (swimmer.x + swimmer.width > width) { swimmer.x = Math.max(0, width - swimmer.width); swimmer.vx = -Math.abs(swimmer.vx); hitEdge = true; }
      if (swimmer.y < 0) { swimmer.y = 0; swimmer.vy = Math.abs(swimmer.vy); hitEdge = true; }
      if (swimmer.y + swimmer.height > height) { swimmer.y = Math.max(0, height - swimmer.height); swimmer.vy = -Math.abs(swimmer.vy); hitEdge = true; }
      if (hitEdge) swimmer.facing *= -1;
      swimmer.element.style.left = `${swimmer.x}px`;
      swimmer.element.style.top = `${swimmer.y}px`;
      swimmer.image.style.transform = `scaleX(${swimmer.facing})`;
    });
    frameId = window.requestAnimationFrame(animateSwimmers);
  }

  function startRound() {
    stopTimers();
    reactionTimeouts.forEach(timeout => window.clearTimeout(timeout));
    reactionTimeouts.clear();
    fedCreatures.clear();
    roundCoins = 0;
    remainingSeconds = 60;
    isRunning = false;
    isFinished = false;
    lastFrame = 0;
    countEl.textContent = '0';
    timeEl.textContent = '60';
    finishEl.classList.add('hidden');
    countdownEl.classList.add('hidden');
    introEl.classList.add('hidden');
    sceneEl.classList.remove('is-finished');
    creatures.forEach(swimmer => {
      swimmer.element.disabled = false;
      swimmer.element.classList.remove('is-fed', 'is-reacting');
      swimmer.element.querySelector('.bunaken-reaction').textContent = '';
      swimmer.element.setAttribute('aria-pressed', 'false');
      swimmer.element.setAttribute('aria-label', `Beri makan ${swimmer.data.name}`);
      swimmer.element.querySelector('.bunaken-feed-treat').classList.remove('hidden');
      swimmer.element.querySelector('.bunaken-fed-mark').classList.remove('is-visible');
    });
    arabelEl.disabled = false;
    arabelEl.classList.remove('is-reacting');
    arabelEl.querySelector('.bunaken-reaction').textContent = '';
    arabelMotion.pauseUntil = 0;
    placeSwimmers();
    countdownValue = 3;
    countdownNumberEl.textContent = '3';
    countdownEl.classList.remove('hidden');
    sound.playPop();
    countdownId = window.setInterval(() => {
      countdownValue -= 1;
      if (countdownValue > 0) {
        countdownNumberEl.textContent = String(countdownValue);
      } else {
        window.clearInterval(countdownId);
        countdownId = null;
        countdownEl.classList.add('hidden');
        isRunning = true;
        lastFrame = 0;
        frameId = window.requestAnimationFrame(animateSwimmers);
        timerId = window.setInterval(() => {
          if (!sceneEl.isConnected) {
            stopTimers();
            resizeObserver.disconnect();
            reactionTimeouts.forEach(timeout => window.clearTimeout(timeout));
            reactionTimeouts.clear();
            return;
          }
          remainingSeconds = Math.max(0, remainingSeconds - 1);
          timeEl.textContent = String(remainingSeconds);
          if (remainingSeconds === 0) finishRound('waktu');
        }, 1000);
      }
    }, 850);
  }

  function finishRound(reason) {
    if (isFinished) return;
    isFinished = true;
    isRunning = false;
    stopTimers();
    sceneEl.classList.add('is-finished');
    swimmers.forEach(swimmer => { swimmer.element.disabled = true; });
    sceneEl.querySelector('#bunaken-finish-title').textContent =
      reason === 'semua' ? 'Semua teman laut sudah makan!' : 'Menyelamnya seru sekali!';
    sceneEl.querySelector('#bunaken-finish-copy').textContent =
      reason === 'semua'
        ? 'Hebat, Arabel berhasil menyapa dan memberi makan semua hewan laut!'
        : `Waktu menyelam selesai. Arabel berhasil memberi makan ${fedCreatures.size} dari 20 teman laut.`;
    sceneEl.querySelector('#bunaken-reward-count').textContent = `${roundCoins} koin`;
    sceneEl.querySelector('#bunaken-total-coins').textContent = String(gameState.getCoins());
    finishEl.classList.remove('hidden');
  }

  creatures.forEach(swimmer => {
    swimmer.element.addEventListener('click', () => {
      if (!isRunning || isFinished || fedCreatures.has(swimmer.data.id)) return;
      sound.playPop();
      fedCreatures.add(swimmer.data.id);
      roundCoins += 1;
      swimmer.element.classList.add('is-fed');
      swimmer.element.setAttribute('aria-pressed', 'true');
      swimmer.element.setAttribute('aria-label', `${swimmer.data.name} sudah makan`);
      swimmer.element.querySelector('.bunaken-feed-treat').classList.add('hidden');
      swimmer.element.querySelector('.bunaken-fed-mark').classList.add('is-visible');
      countEl.textContent = String(fedCreatures.size);
      triggerReaction(swimmer, foodReactions[Math.floor(Math.random() * foodReactions.length)], 2200);
      gameState.addCoins(1);
      const rect = swimmer.element.getBoundingClientRect();
      animateCoinFly(rect.left + rect.width / 2, rect.top + rect.height / 2);
      if (fedCreatures.size === seaCreatures.length) finishRound('semua');
    });
  });

  arabelEl.addEventListener('click', () => {
    if (!isRunning || isFinished) return;
    sound.playPop();
    arabelMotion.pauseUntil = performance.now() + 1200;
    triggerReaction(arabelMotion, arabelReactions[Math.floor(Math.random() * arabelReactions.length)], 1500);
  });

  sceneEl.querySelector('#bunaken-start').addEventListener('click', startRound);
  sceneEl.querySelector('#bunaken-again').addEventListener('click', startRound);
  sceneEl.querySelector('#bunaken-finish-home').addEventListener('click', () => onBackHome?.());

  const resizeObserver = new ResizeObserver(() => {
    if (!isRunning || isFinished) return;
    const width = playfield.clientWidth;
    const height = playfield.clientHeight;
    swimmers.forEach(swimmer => {
      swimmer.x = Math.min(swimmer.x, Math.max(0, width - swimmer.width));
      swimmer.y = Math.min(swimmer.y, Math.max(0, height - swimmer.height));
      swimmer.element.style.left = `${swimmer.x}px`;
      swimmer.element.style.top = `${swimmer.y}px`;
    });
  });
  resizeObserver.observe(playfield);
  placeSwimmers();
  const sceneObserver = new MutationObserver(() => {
    if (sceneEl.isConnected) return;
    stopTimers();
    resizeObserver.disconnect();
    reactionTimeouts.forEach(timeout => window.clearTimeout(timeout));
    reactionTimeouts.clear();
    sceneObserver.disconnect();
  });
  sceneObserver.observe(container, { childList: true });
}
