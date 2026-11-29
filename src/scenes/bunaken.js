/** Bunaken snorkeling mini-game: feed each sea friend once during a 60-second visit. */

import { gameState } from '../state.js';
import { sound } from '../audio.js';
import { animateCoinFly } from '../components/celebration.js';

const seaFriends = [
  { id: 'turtle', name: 'Penyu', kind: 'turtle', art: 'turtle', food: '🍃' },
  { id: 'clownfish', name: 'Ikan badut', kind: 'clownfish', art: 'fish', food: '🫧' },
  { id: 'starfish', name: 'Bintang laut', kind: 'starfish', art: 'star', food: '🦐' },
  { id: 'butterflyfish', name: 'Ikan kupu-kupu', kind: 'butterfly', art: 'fish', food: '🫧' },
  { id: 'ray', name: 'Ikan pari', kind: 'ray', art: 'ray', food: '🦐' },
  { id: 'seahorse', name: 'Kuda laut', kind: 'seahorse', art: 'horse', food: '🫧' }
];

function creatureArt(type) {
  const art = {
    turtle: '<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M25 46q5-26 35-28 32 2 38 27-8 24-39 26-30-2-34-25z" fill="#64bd87" stroke="#315c48" stroke-width="4"/><path d="M40 40q20-18 41 0l-5 22q-18 8-34-1z" fill="#95dda6" stroke="#315c48" stroke-width="3"/><path d="M31 35 14 21q-9-2-7 9l14 17m12 20-9 14q3 9 12 3l11-13m35-38 10-15q10-4 11 7L92 43m-8 22 13 13q9 2 8-8L94 57" fill="#79cf95" stroke="#315c48" stroke-width="4" stroke-linejoin="round"/><circle cx="101" cy="38" r="3.5" fill="#253d39"/><path d="M97 47q6 5 11 0" fill="none" stroke="#315c48" stroke-width="2.5" stroke-linecap="round"/></svg>',
    fish: '<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M24 45q29-34 68 0-39 34-68 0z" fill="#ff9a61" stroke="#714b3d" stroke-width="4"/><path d="M27 45 8 26v38z" fill="#ffd15f" stroke="#714b3d" stroke-width="4" stroke-linejoin="round"/><path d="M54 17q10 27 0 56m20-53q11 25 2 49" fill="none" stroke="#fff8e7" stroke-width="8"/><circle cx="83" cy="39" r="3.5" fill="#352a27"/><path d="M64 50q7 5 13 0" fill="none" stroke="#714b3d" stroke-width="2.5" stroke-linecap="round"/></svg>',
    star: '<svg viewBox="0 0 120 90" aria-hidden="true"><path d="m62 8 13 25 29 3-21 19 6 28-27-14-25 14 5-29-21-18 29-4z" fill="#ff9f85" stroke="#86554d" stroke-width="4" stroke-linejoin="round"/><circle cx="52" cy="50" r="2.8" fill="#523e38"/><circle cx="70" cy="50" r="2.8" fill="#523e38"/><path d="M54 58q8 8 15 0" fill="none" stroke="#523e38" stroke-width="2.5" stroke-linecap="round"/></svg>',
    ray: '<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M13 49q24-35 47-27 24-9 47 27-23-10-37 2l-10 23-10-23q-14-12-37-2z" fill="#8b9ed0" stroke="#4c557b" stroke-width="4" stroke-linejoin="round"/><path d="M60 72q-2 12-13 13" fill="none" stroke="#4c557b" stroke-width="4" stroke-linecap="round"/><circle cx="47" cy="44" r="3" fill="#263448"/><circle cx="73" cy="44" r="3" fill="#263448"/><path d="M54 53q6 5 12 0" fill="none" stroke="#4c557b" stroke-width="2.5" stroke-linecap="round"/></svg>',
    horse: '<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M45 73q-8-9-4-24l8-16q-2-17 10-24 13-7 22 3l17 8q9 6 5 15l-13-4-8 9q-4 11-3 25l14 13q3 7-6 8l-20-12-6-16-7 17q-4 7-11 0l-6-9-6 7q-7 3-9-4z" fill="#f7bf63" stroke="#80533e" stroke-width="4" stroke-linejoin="round"/><circle cx="78" cy="21" r="2.8" fill="#352a27"/><path d="M66 9q-8-12-15-2m31-1q8-13 15-3" fill="none" stroke="#80533e" stroke-width="4" stroke-linecap="round"/></svg>'
  };
  return art[type] || art.fish;
}

export function renderBunakenScene(container, { onBackHome, onOpenMap }) {
  const sceneEl = document.createElement('div');
  sceneEl.className = 'scene scene-destination scene-bunaken';
  let secondsLeft = 60;
  const fedFriends = new Set();
  let timerId = null;

  sceneEl.innerHTML = `
    <div class="bunaken-backdrop" aria-hidden="true"></div>
    <header class="bunaken-header">
      <div class="bunaken-title-card">
        <span class="location-badge">📍 Bunaken, Sulawesi Utara</span>
        <h2>Ayo snorkeling bersama teman laut! 🐠</h2>
        <p>Ketuk setiap hewan untuk memberinya makan dan mendapatkan 1 koin.</p>
      </div>
      <div class="bunaken-timer-pill" aria-live="polite">
        <span class="timer-icon">⏱️</span>
        <span>Sisa waktu <strong id="bunaken-time">60</strong> detik</span>
      </div>
    </header>

    <div class="bunaken-stage">
      <div class="bunaken-arabel-card">
        <img src="public/assets/characters/arabel/arabel.png" alt="Arabel sedang snorkeling" />
        <span>Arabel</span>
        <div class="bunaken-speech" id="bunaken-cheer">Wah, banyak teman laut! 💙</div>
      </div>
      <div class="bunaken-friends-grid">
        ${seaFriends.map((friend, index) => `
          <button class="bunaken-creature bunaken-${friend.kind}" data-friend="${friend.id}" style="--drift-delay:${index * -0.45}s" aria-label="Beri makan ${friend.name}" aria-pressed="false">
            <span class="creature-sparkle" aria-hidden="true">✦</span>
            <span class="creature-art">${creatureArt(friend.art)}</span>
            <span class="creature-name">${friend.name}</span>
            <span class="creature-food" aria-hidden="true">${friend.food}</span>
            <span class="creature-fed-label">Sudah makan 💖</span>
          </button>
        `).join('')}
      </div>
    </div>

    <div class="bunaken-bottom-row">
      <div class="bunaken-progress" aria-live="polite"><span>Teman yang sudah diberi makan</span><strong><span id="bunaken-fed-count">0</span> / ${seaFriends.length}</strong></div>
      <div class="bunaken-nav-actions">
        <button class="btn btn-secondary btn-large" id="bunaken-map"><span>🗺️ Peta</span></button>
        <button class="btn btn-primary btn-large" id="bunaken-home"><span>🏡 Kembali ke Cisauk</span></button>
      </div>
    </div>

    <div class="bunaken-finish hidden" id="bunaken-finish" role="dialog" aria-modal="true" aria-labelledby="bunaken-finish-title">
      <div class="bunaken-finish-card bounce-in">
        <div class="bunaken-finish-art">🐢 🐠 🪸</div>
        <h2 id="bunaken-finish-title">Snorkelingnya seru sekali!</h2>
        <p id="bunaken-finish-copy">Arabel sudah bertemu teman-teman laut.</p>
        <div class="bunaken-finish-actions">
          <button class="btn btn-secondary btn-large" id="bunaken-again">Snorkeling lagi 🌊</button>
          <button class="btn btn-primary btn-large" id="bunaken-finish-home">🏡 Kembali ke Cisauk</button>
        </div>
      </div>
    </div>
  `;

  container.innerHTML = '';
  container.appendChild(sceneEl);

  const timeEl = sceneEl.querySelector('#bunaken-time');
  const countEl = sceneEl.querySelector('#bunaken-fed-count');
  const cheerEl = sceneEl.querySelector('#bunaken-cheer');
  const finishEl = sceneEl.querySelector('#bunaken-finish');

  function finishRound() {
    window.clearInterval(timerId);
    timerId = null;
    sceneEl.querySelectorAll('.bunaken-creature').forEach(button => { button.disabled = true; });
    sceneEl.querySelector('#bunaken-finish-copy').textContent =
      `Arabel memberi makan ${fedFriends.size} teman laut dan mendapatkan ${fedFriends.size} koin. Terima kasih, teman-teman!`;
    finishEl.classList.remove('hidden');
  }

  function startRound() {
    window.clearInterval(timerId);
    secondsLeft = 60;
    fedFriends.clear();
    timeEl.textContent = secondsLeft;
    countEl.textContent = '0';
    finishEl.classList.add('hidden');
    cheerEl.textContent = 'Wah, banyak teman laut! 💙';
    sceneEl.querySelectorAll('.bunaken-creature').forEach(button => {
      button.disabled = false;
      button.classList.remove('is-fed');
      button.setAttribute('aria-pressed', 'false');
    });
    timerId = window.setInterval(() => {
      if (!sceneEl.isConnected) {
        window.clearInterval(timerId);
        timerId = null;
        return;
      }
      secondsLeft = Math.max(0, secondsLeft - 1);
      timeEl.textContent = secondsLeft;
      if (secondsLeft === 0) finishRound();
    }, 1000);
  }

  sceneEl.querySelectorAll('.bunaken-creature').forEach(button => {
    button.addEventListener('click', () => {
      const friend = seaFriends.find(item => item.id === button.dataset.friend);
      if (!friend || fedFriends.has(friend.id) || secondsLeft <= 0) return;
      sound.playPop();
      fedFriends.add(friend.id);
      button.classList.add('is-fed');
      button.setAttribute('aria-pressed', 'true');
      button.setAttribute('aria-label', `${friend.name} sudah diberi makan`);
      countEl.textContent = fedFriends.size;
      cheerEl.textContent = `${friend.name} senang sekali! +1 koin untuk Arabel! ✨`;
      gameState.addCoins(1);
      const rect = button.getBoundingClientRect();
      animateCoinFly(rect.left + rect.width / 2, rect.top + rect.height / 2);
    });
  });

  sceneEl.querySelector('#bunaken-map').addEventListener('click', () => onOpenMap?.());
  sceneEl.querySelector('#bunaken-home').addEventListener('click', () => onBackHome?.());
  sceneEl.querySelector('#bunaken-finish-home').addEventListener('click', () => onBackHome?.());
  sceneEl.querySelector('#bunaken-again').addEventListener('click', () => {
    sound.playPop();
    startRound();
  });

  startRound();
}
