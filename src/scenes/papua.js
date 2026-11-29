import { gameState } from '../state.js';
import { sound } from '../audio.js';
import { createConfettiBurst } from '../components/celebration.js';

const songs = [
  { id: 'apuse', name: 'Apuse' },
  { id: 'sajojo', name: 'Sajojo' },
  { id: 'yamko', name: 'Yamko Rambe Yamko' }
];

const asset = file => `public/assets/papua/${file}`;
const poseAsset = (songId, pose) => asset(`${songId}-${pose}.png`);

export function renderPapuaScene(container) {
  const scene = document.createElement('div');
  scene.className = 'scene scene-papua';
  scene.innerHTML = `
    <div class="papua-backdrop" aria-hidden="true"></div>
    <div class="papua-shade" aria-hidden="true"></div>

    <main class="papua-game" aria-label="Permainan menari mengikuti lagu Papua">
      <header class="papua-heading">
        <div class="papua-heading-copy">
          <span class="papua-eyebrow">Nyanyian dan tarian · Papua</span>
          <h1>Yuk menari bersama Arabel!</h1>
          <p>Ketuk satu gambar untuk mendengarkan lagunya dan melihat Arabel berjoget.</p>
        </div>
        <div class="papua-progress" aria-live="polite">
          <span>Lagu selesai</span><strong id="papua-count">0 / 3</strong>
          <span>Hadiah selesai</span><strong>100 🪙</strong>
        </div>
      </header>

      <div class="papua-song-list" id="papua-song-list" role="group" aria-label="Pilih satu lagu untuk menari">
        ${songs.map(song => `
          <button class="papua-song-card" type="button" data-song="${song.id}" aria-label="Menari mengikuti lagu ${song.name}" aria-pressed="false">
            <img class="papua-dancer" src="${poseAsset(song.id, 1)}" alt="" draggable="false" />
          </button>
        `).join('')}
      </div>
    </main>

    <section class="papua-result hidden" id="papua-result" role="dialog" aria-modal="true" aria-labelledby="papua-result-title">
      <div class="papua-result-card">
        <div class="papua-result-art"><img src="${poseAsset('sajojo', 2)}" alt="Arabel menari dengan gembira" /></div>
        <div class="papua-result-copy">
          <span class="papua-eyebrow">🎉 Semua lagu selesai!</span>
          <h2 id="papua-result-title">Hebat, kamu ikut menari!</h2>
          <p>Arabel senang mendengarkan lagu-lagu bersamamu.</p>
          <div class="papua-reward"><span>🪙</span><strong>+100 koin</strong><small>hadiah tarian Papua</small></div>
          <p class="papua-total">Koin Arabel sekarang: <strong id="papua-total-coins">0</strong> 🪙</p>
          <button class="btn btn-primary btn-large papua-replay" id="papua-replay" type="button">Menari lagi 🌺</button>
        </div>
      </div>
    </section>
  `;

  container.innerHTML = '';
  container.appendChild(scene);

  const count = scene.querySelector('#papua-count');
  const result = scene.querySelector('#papua-result');
  const completedSongs = new Set();
  let activeSongId = null;
  let poseTimer = null;
  let finished = false;

  function getCard(songId) {
    return scene.querySelector(`[data-song="${songId}"]`);
  }

  function updateProgress() {
    count.textContent = `${completedSongs.size} / ${songs.length}`;
  }

  function stopDance(stopSound = true) {
    const previousSongId = activeSongId;
    activeSongId = null;
    if (poseTimer) {
      window.clearInterval(poseTimer);
      poseTimer = null;
    }
    if (previousSongId) {
      const card = getCard(previousSongId);
      card?.classList.remove('is-dancing', 'is-playing');
      card?.setAttribute('aria-pressed', 'false');
      const dancer = card?.querySelector('.papua-dancer');
      if (dancer) dancer.src = poseAsset(previousSongId, 1);
      if (stopSound) sound.stopPapuaSong();
    }
    return previousSongId;
  }

  function completeSong(songId) {
    completedSongs.add(songId);
    const card = getCard(songId);
    card?.classList.add('is-complete');
    card?.setAttribute('aria-pressed', 'false');
    updateProgress();
    if (completedSongs.size === songs.length) finishGame();
  }

  function finishGame() {
    if (finished) return;
    finished = true;
    gameState.addCoins(100);
    scene.querySelector('#papua-total-coins').textContent = String(gameState.getCoins());
    sound.playVictory();
    createConfettiBurst();
    result.classList.remove('hidden');
  }

  function playSong(song) {
    if (finished) return;
    if (activeSongId === song.id) {
      stopDance();
      if (sound.isEnabled()) sound.startBGM('papua');
      return;
    }

    stopDance();
    const card = getCard(song.id);
    const dancer = card.querySelector('.papua-dancer');
    let pose = 1;
    activeSongId = song.id;
    card.classList.add('is-dancing', 'is-playing');
    card.setAttribute('aria-pressed', 'true');
    poseTimer = window.setInterval(() => {
      pose = (pose % 3) + 1;
      dancer.src = poseAsset(song.id, pose);
    }, 520);

    const started = sound.playPapuaSong(song.id, didFinish => {
      if (activeSongId !== song.id) return;
      stopDance(false);
      if (didFinish) completeSong(song.id);
    });

    if (!started) {
      stopDance(false);
    }
  }

  songs.forEach(song => getCard(song.id).addEventListener('click', () => playSong(song)));

  scene.querySelector('#papua-replay').addEventListener('click', () => {
    finished = false;
    completedSongs.clear();
    scene.querySelectorAll('.papua-song-card').forEach(card => {
      card.classList.remove('is-complete', 'is-playing', 'is-dancing');
      card.setAttribute('aria-pressed', 'false');
      card.querySelector('.papua-dancer').src = poseAsset(card.dataset.song, 1);
    });
    result.classList.add('hidden');
    updateProgress();
    sound.playPop();
  });

  updateProgress();
}
