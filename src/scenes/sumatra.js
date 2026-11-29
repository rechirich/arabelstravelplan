/** Drag six colorful Sumatra objects onto their matching silhouettes. */

import { gameState } from '../state.js';
import { sound } from '../audio.js';
import { createConfettiBurst } from '../components/celebration.js';

const items = [
  { id: 'rumah-gadang', name: 'Rumah Gadang' },
  { id: 'gajah-sumatera', name: 'Gajah Sumatera' },
  { id: 'harimau-sumatera', name: 'Harimau Sumatera' },
  { id: 'rafflesia', name: 'Bunga Rafflesia' },
  { id: 'rumah-batak', name: 'Rumah Bolon' },
  { id: 'badak-sumatera', name: 'Badak Sumatera' }
];

const localGreetings = [
  { region: 'Bahasa Aceh', greeting: 'Peumulia jamee! Nan lôn Arabel.', success: 'Hore, berhasil! Peumulia jamee, rakan!' },
  { region: 'Bahasa Minangkabau', greeting: 'Salamaik datang! Namo ambo Arabel.', success: 'Berhasil bana! Tarimo kasih!' },
  { region: 'Bahasa Batak Toba', greeting: 'Menjuah-juah! Goarhu Arabel.', success: 'Horas! Mauliate! Berhasil!' },
  { region: 'Bahasa Lampung', greeting: 'Tabik pun! Nyak gelarku Arabel.', success: 'Helau! Berhasil! Tabik pun!' }
];

const asset = file => `public/assets/sumatra/${file}`;
const objectAsset = (color, id) => asset(`objects/${color ? 'color' : 'grey'}-${id}.png`);

function shuffled(list) {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function renderSumatraScene(container) {
  const scene = document.createElement('div');
  scene.className = 'scene scene-sumatra';
  scene.innerHTML = `
    <div class="sumatra-backdrop" aria-hidden="true"></div>
    <div class="sumatra-shade" aria-hidden="true"></div>

    <section class="sumatra-intro" id="sumatra-intro" aria-labelledby="sumatra-intro-title">
      <div class="sumatra-intro-copy">
        <span class="sumatra-eyebrow">Pulau Sumatera · Indonesia</span>
        <h1 id="sumatra-intro-title">Ayo jelajahi Sumatera!</h1>
        <p>Kenali rumah, hewan, dan bunga khas Sumatera. Ketuk Arabel untuk mendengar sapaan dari daerah lain.</p>
        <button class="btn btn-primary btn-large sumatra-start" id="sumatra-start" type="button">Mulai mencocokkan ✨</button>
      </div>
      <button class="sumatra-greeting-card" id="sumatra-greeting" type="button" aria-label="Ketuk untuk mengganti sapaan daerah">
        <img src="${asset('arabel.png')}" alt="Arabel mengenakan pakaian adat Sumatera" />
        <span class="sumatra-greeting-bubble" aria-live="polite">
          <small id="sumatra-greeting-region"></small>
          <strong id="sumatra-greeting-text"></strong>
        </span>
        <span class="sumatra-greeting-hint">Ketuk Arabel untuk sapaan lain ↻</span>
      </button>
    </section>

    <main class="sumatra-game hidden" id="sumatra-game" aria-label="Permainan mencocokkan objek Sumatera">
      <header class="sumatra-game-header">
        <div>
          <span class="sumatra-eyebrow">Misi mencocokkan</span>
          <h1>Pasangkan setiap gambar!</h1>
          <p>Seret gambar berwarna ke bayangan yang sesuai.</p>
        </div>
        <div class="sumatra-progress" aria-live="polite">
          <span>Cocok</span><strong id="sumatra-matched">0 / 6</strong>
          <span>Hadiah selesai</span><strong>100 🪙</strong>
        </div>
      </header>
      <div class="sumatra-board">
        <div class="sumatra-target-grid" id="sumatra-target-grid" role="group" aria-label="Enam bayangan gambar yang harus dicocokkan"></div>
        <div class="sumatra-object-rail" id="sumatra-object-rail" role="group" aria-label="Gambar berwarna untuk diseret"></div>
      </div>
    </main>

    <section class="sumatra-result hidden" id="sumatra-result" role="dialog" aria-modal="true" aria-labelledby="sumatra-result-title">
      <div class="sumatra-result-card">
        <div class="sumatra-result-art"><img src="${asset('arabel-jump.png')}" alt="Arabel melompat gembira" /></div>
        <div class="sumatra-result-copy">
          <span class="sumatra-eyebrow">Misi selesai! 🌟</span>
          <h2 id="sumatra-result-title">Semua gambar cocok!</h2>
          <button class="sumatra-success-phrase" id="sumatra-success-phrase" type="button" aria-label="Ketuk untuk ucapan selamat dari daerah lain"></button>
          <p class="sumatra-reward">Hadiahmu <strong>100 koin</strong> 🪙</p>
          <p class="sumatra-total">Koin Arabel sekarang: <strong id="sumatra-total-coins">0</strong> 🪙</p>
          <button class="btn btn-primary btn-large sumatra-replay" id="sumatra-replay" type="button">Main lagi 🌺</button>
        </div>
      </div>
    </section>
  `;

  container.innerHTML = '';
  container.appendChild(scene);

  const intro = scene.querySelector('#sumatra-intro');
  const game = scene.querySelector('#sumatra-game');
  const result = scene.querySelector('#sumatra-result');
  const targetGrid = scene.querySelector('#sumatra-target-grid');
  const objectRail = scene.querySelector('#sumatra-object-rail');
  const greetingRegion = scene.querySelector('#sumatra-greeting-region');
  const greetingText = scene.querySelector('#sumatra-greeting-text');
  const matchedCount = scene.querySelector('#sumatra-matched');
  let greetingIndex = Math.floor(Math.random() * localGreetings.length);
  let successIndex = 0;
  let matched = 0;
  let selectedId = null;
  let finished = false;
  let activeDrag = null;
  let suppressClick = false;

  function updateGreeting() {
    const phrase = localGreetings[greetingIndex];
    greetingRegion.textContent = phrase.region;
    greetingText.textContent = phrase.greeting;
  }

  function updateSuccessPhrase() {
    const phrase = localGreetings[successIndex];
    const button = scene.querySelector('#sumatra-success-phrase');
    button.innerHTML = `<small>${phrase.region}</small><strong>${phrase.success}</strong><span>Ketuk untuk ucapan daerah lain ↻</span>`;
  }

  function makeTarget(item) {
    const target = document.createElement('button');
    target.className = 'sumatra-target';
    target.type = 'button';
    target.dataset.item = item.id;
    target.setAttribute('aria-label', `Bayangan ${item.name}`);
    target.innerHTML = `<img src="${objectAsset(false, item.id)}" alt="" draggable="false" />`;
    target.addEventListener('click', () => {
      if (selectedId) tryMatch(selectedId, target);
    });
    return target;
  }

  function clearSelection() {
    selectedId = null;
    objectRail.querySelectorAll('.sumatra-object.is-selected').forEach(card => card.classList.remove('is-selected'));
  }

  function tryMatch(itemId, target) {
    if (finished || target.disabled || target.classList.contains('is-matched')) return;
    const source = objectRail.querySelector(`.sumatra-object[data-item="${itemId}"]`);
    if (!source) return;

    if (target.dataset.item !== itemId) {
      target.classList.remove('is-wrong');
      source.classList.remove('is-wrong');
      void target.offsetWidth;
      target.classList.add('is-wrong');
      source.classList.add('is-wrong');
      sound.playPop();
      window.setTimeout(() => {
        target.classList.remove('is-wrong');
        source.classList.remove('is-wrong');
      }, 500);
      clearSelection();
      return;
    }

    target.classList.add('is-matched');
    target.querySelector('img').src = objectAsset(true, itemId);
    target.setAttribute('aria-label', `${items.find(item => item.id === itemId)?.name} cocok`);
    target.disabled = true;
    source.classList.add('is-placed');
    source.disabled = true;
    matched += 1;
    matchedCount.textContent = `${matched} / ${items.length}`;
    sound.playPop();
    clearSelection();

    if (matched === items.length) finishGame();
  }

  function finishGame() {
    if (finished) return;
    finished = true;
    gameState.addCoins(100);
    scene.querySelector('#sumatra-total-coins').textContent = String(gameState.getCoins());
    successIndex = (greetingIndex + 1) % localGreetings.length;
    updateSuccessPhrase();
    sound.playVictory();
    createConfettiBurst(window.innerWidth * 0.5, window.innerHeight * 0.45);
    window.setTimeout(() => result.classList.remove('hidden'), 500);
  }

  function moveGhost(event) {
    if (!activeDrag) return;
    const dx = event.clientX - activeDrag.startX;
    const dy = event.clientY - activeDrag.startY;
    if (Math.hypot(dx, dy) > 8) activeDrag.didMove = true;
    activeDrag.ghost.style.left = `${event.clientX}px`;
    activeDrag.ghost.style.top = `${event.clientY}px`;
  }

  function endDrag(event, allowDrop = true) {
    if (!activeDrag) return;
    const drag = activeDrag;
    const target = allowDrop && drag.didMove
      ? document.elementFromPoint(event.clientX, event.clientY)?.closest('.sumatra-target')
      : null;
    drag.source.classList.remove('is-dragging');
    drag.ghost.remove();
    activeDrag = null;
    suppressClick = drag.didMove;
    if (suppressClick) window.setTimeout(() => { suppressClick = false; }, 0);
    if (target) tryMatch(drag.itemId, target);
    else if (drag.didMove) clearSelection();
  }

  function makeObject(item) {
    const object = document.createElement('button');
    object.className = 'sumatra-object';
    object.type = 'button';
    object.dataset.item = item.id;
    object.setAttribute('aria-label', `${item.name}, pilih lalu ketuk bayangan yang sesuai`);
    object.innerHTML = `<img src="${objectAsset(true, item.id)}" alt="" draggable="false" />`;

    object.addEventListener('pointerdown', event => {
      if (finished || object.disabled || !event.isPrimary || event.button !== 0) return;
      event.preventDefault();
      selectedId = item.id;
      objectRail.querySelectorAll('.sumatra-object').forEach(card => card.classList.toggle('is-selected', card === object));
      const ghost = object.querySelector('img').cloneNode();
      ghost.className = 'sumatra-drag-ghost';
      ghost.style.left = `${event.clientX}px`;
      ghost.style.top = `${event.clientY}px`;
      document.body.appendChild(ghost);
      activeDrag = { itemId: item.id, source: object, ghost, startX: event.clientX, startY: event.clientY, didMove: false };
      object.setPointerCapture(event.pointerId);
    });
    object.addEventListener('pointermove', moveGhost);
    object.addEventListener('pointerup', event => endDrag(event));
    object.addEventListener('pointercancel', event => endDrag(event, false));
    object.addEventListener('click', () => {
      if (suppressClick || finished || object.disabled) return;
      selectedId = selectedId === item.id ? null : item.id;
      objectRail.querySelectorAll('.sumatra-object').forEach(card => card.classList.toggle('is-selected', card.dataset.item === selectedId));
    });
    return object;
  }

  function startRound() {
    matched = 0;
    selectedId = null;
    finished = false;
    matchedCount.textContent = `0 / ${items.length}`;
    result.classList.add('hidden');
    targetGrid.innerHTML = '';
    objectRail.innerHTML = '';
    shuffled(items).forEach(item => targetGrid.appendChild(makeTarget(item)));
    shuffled(items).forEach(item => objectRail.appendChild(makeObject(item)));
  }

  scene.querySelector('#sumatra-greeting').addEventListener('click', () => {
    greetingIndex = (greetingIndex + 1) % localGreetings.length;
    updateGreeting();
    sound.playPop();
  });

  scene.querySelector('#sumatra-start').addEventListener('click', () => {
    sound.playPop();
    intro.classList.add('hidden');
    game.classList.remove('hidden');
    startRound();
  });

  scene.querySelector('#sumatra-success-phrase').addEventListener('click', () => {
    successIndex = (successIndex + 1) % localGreetings.length;
    updateSuccessPhrase();
    sound.playPop();
  });

  scene.querySelector('#sumatra-replay').addEventListener('click', () => {
    greetingIndex = (greetingIndex + 1) % localGreetings.length;
    updateGreeting();
    intro.classList.add('hidden');
    game.classList.remove('hidden');
    startRound();
    sound.playPop();
  });

  updateGreeting();
}
