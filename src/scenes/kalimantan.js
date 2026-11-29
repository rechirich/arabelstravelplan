/** Tap each animal's cage five times to set the Kalimantan animals free. */

import { gameState } from '../state.js';
import { sound } from '../audio.js';
import { createConfettiBurst } from '../components/celebration.js';

const animals = [
  { id: 'pesut', name: 'Pesut Mahakam', cage: 'cage-pesut.png', saved: 'saved-pesut.png', emoji: '🐬' },
  { id: 'bekantan', name: 'Bekantan', cage: 'cage-bekantan.png', saved: 'saved-bekantan.png', emoji: '🐒' },
  { id: 'orangutan', name: 'Orangutan', cage: 'cage-orangutan.png', saved: 'saved-orangutan.png', emoji: '🦧' },
  { id: 'enggang', name: 'Burung enggang', cage: 'cage-enggang.png', saved: 'saved-enggang.png', emoji: '🦜' },
  { id: 'macan-dahan', name: 'Macan dahan', cage: 'cage-macan-dahan.png', saved: 'saved-macan-dahan.png', emoji: '🐆' },
  { id: 'beruang-madu', name: 'Beruang madu', cage: 'cage-beruang-madu.png', saved: 'saved-beruang-madu.png', emoji: '🐻' }
];

const villainLines = [
  'Hihihi! Hewan-hewan ini jadi teman bermainku saja!',
  'Aku mau menyimpan mereka sendiri!',
  'Mereka belum boleh pulang dulu, ya!',
  'Hutan ini mau kujadikan rumahku!'
];

const asset = file => `public/assets/kalimantan/${file}`;

export function renderKalimantanScene(container) {
  const scene = document.createElement('div');
  scene.className = 'scene scene-kalimantan';
  scene.innerHTML = `
    <div class="kalimantan-backdrop" aria-hidden="true"></div>
    <div class="kalimantan-shade" aria-hidden="true"></div>

    <section class="kalimantan-intro" id="kalimantan-intro" aria-labelledby="kalimantan-intro-title">
      <div class="kalimantan-intro-copy">
        <span class="kalimantan-eyebrow">Misi penyelamatan · Kalimantan</span>
        <h1 id="kalimantan-intro-title">Ayo bebaskan teman-teman hutan!</h1>
        <p>Ada enam hewan Kalimantan yang perlu ditolong. Ketuk kurungan <strong>5 kali</strong> untuk membukanya, lalu mereka bisa kembali ke habitatnya.</p>
        <p class="kalimantan-kindness-note">Mengurung satwa liar itu tidak baik. Kita akan menolong mereka dengan hati-hati. 🌿</p>
        <div class="kalimantan-intro-actions">
          <button class="btn btn-primary btn-large kalimantan-start-button" id="kalimantan-start" type="button">Mulai Menolong! 🐾</button>
          <span>Setiap hewan yang bebas memberi <strong>10 koin</strong> 🪙</span>
        </div>
      </div>

      <div class="kalimantan-villain-stage">
        <button class="kalimantan-villain-talk" id="kalimantan-villain-talk" type="button" aria-label="Ketuk penjahat untuk mendengar ucapannya">
          <span class="kalimantan-villain-bubble" id="kalimantan-villain-line" aria-live="polite">Hihihi! Mereka tidak boleh pulang ke hutan!</span>
          <img src="${asset('villain.png')}" alt="Penjahat dalam cerita" />
          <span class="kalimantan-tap-hint">Ketuk penjahat untuk bicara</span>
        </button>
      </div>
    </section>

    <main class="kalimantan-game-screen hidden" id="kalimantan-game" aria-label="Permainan menyelamatkan hewan Kalimantan">
      <header class="kalimantan-game-heading">
        <div>
          <span class="kalimantan-eyebrow">Misi penyelamatan</span>
          <h1>Ketuk kurungan lima kali!</h1>
          <p>Setiap ketukan membuat kurungan bergetar. Pilih hewan mana saja untuk ditolong.</p>
        </div>
        <div class="kalimantan-score" aria-live="polite">
          <span>Hewan bebas</span><strong id="kalimantan-rescued-count">0 / 6</strong>
          <span>🪙 Koin didapat</span><strong id="kalimantan-earned-count">0</strong>
        </div>
      </header>
      <div class="kalimantan-cage-grid" id="kalimantan-cage-grid" role="group" aria-label="Pilih kurungan hewan"></div>
      <p class="kalimantan-game-tip" id="kalimantan-game-tip" aria-live="polite">Ayo bantu teman-teman hewan kembali ke rumah mereka! 🌳</p>
    </main>

    <section class="kalimantan-result hidden" id="kalimantan-result" role="dialog" aria-modal="true" aria-labelledby="kalimantan-result-title">
      <div class="kalimantan-result-card">
        <div class="kalimantan-capture-art"><img src="${asset('villain-captured.png')}" alt="Arabel tertawa setelah penjahat ditangkap dan hewan-hewan ditolong" /></div>
        <div class="kalimantan-result-copy">
          <span class="kalimantan-eyebrow">Misi berhasil! 🌟</span>
          <h2 id="kalimantan-result-title">Semua teman sudah bebas!</h2>
          <p>Kita sudah menolong enam hewan Kalimantan. Satwa liar harus dilindungi dan tinggal di habitat aslinya, seperti hutan dan sungai. Kalau melihat hewan yang perlu bantuan, beri tahu orang dewasa, ya.</p>
          <div class="kalimantan-reward-line"><span>🪙</span><strong id="kalimantan-result-earned">+60 koin</strong><small>hadiah penyelamatan</small></div>
          <p class="kalimantan-total-line">Koin Arabel sekarang: <strong id="kalimantan-result-total">0</strong> 🪙</p>
          <button class="btn btn-primary btn-large kalimantan-replay-button" id="kalimantan-replay" type="button">Main lagi 🌿</button>
        </div>
      </div>
    </section>
  `;

  container.innerHTML = '';
  container.appendChild(scene);

  const intro = scene.querySelector('#kalimantan-intro');
  const game = scene.querySelector('#kalimantan-game');
  const result = scene.querySelector('#kalimantan-result');
  const grid = scene.querySelector('#kalimantan-cage-grid');
  const tip = scene.querySelector('#kalimantan-game-tip');
  let villainLine = 0;
  let rescued = 0;
  let earned = 0;
  let finished = false;

  scene.querySelector('#kalimantan-villain-talk').addEventListener('click', () => {
    villainLine = (villainLine + 1) % villainLines.length;
    scene.querySelector('#kalimantan-villain-line').textContent = villainLines[villainLine];
    sound.playPop();
  });

  function showResult() {
    finished = true;
    sound.playVictory();
    createConfettiBurst(window.innerWidth * 0.5, window.innerHeight * 0.45);
    scene.querySelector('#kalimantan-result-earned').textContent = `+${earned} koin`;
    scene.querySelector('#kalimantan-result-total').textContent = String(gameState.getCoins());
    result.classList.remove('hidden');
  }

  function buildCages() {
    grid.innerHTML = '';
    animals.forEach(animal => {
      let taps = 0;
      const card = document.createElement('article');
      card.className = 'kalimantan-animal-card';
      card.dataset.animal = animal.id;
      card.innerHTML = `
        <h2>${animal.emoji} ${animal.name}</h2>
        <button class="kalimantan-cage-button" type="button" aria-label="Kurungan ${animal.name}, ketuk 5 kali untuk membukanya">
          <span class="kalimantan-animal-art"><img src="${asset(animal.cage)}" alt="${animal.name} di dalam kurungan" /></span>
          <span class="kalimantan-tap-count">Ketuk <strong>0</strong> / 5</span>
        </button>
        <span class="kalimantan-animal-status" aria-live="polite">Ayo bantu!</span>
      `;
      const button = card.querySelector('.kalimantan-cage-button');
      const art = card.querySelector('.kalimantan-animal-art');
      const count = card.querySelector('.kalimantan-tap-count strong');
      const status = card.querySelector('.kalimantan-animal-status');

      button.addEventListener('click', () => {
        if (finished || card.classList.contains('is-rescued')) return;
        taps += 1;
        sound.playPop();
        count.textContent = String(taps);
        art.classList.remove('is-shaking');
        void art.offsetWidth;
        art.classList.add('is-shaking');
        window.setTimeout(() => art.classList.remove('is-shaking'), 430);

        if (taps < 5) {
          status.textContent = taps === 4 ? 'Satu ketukan lagi! ✨' : 'Tok! Kurungannya bergoyang!';
          tip.textContent = `${animal.name}: ${5 - taps} ketukan lagi!`;
          button.setAttribute('aria-label', `Kurungan ${animal.name}, sudah ${taps} dari 5 ketukan`);
          return;
        }

        card.classList.add('is-rescued');
        button.disabled = true;
        button.setAttribute('aria-label', `${animal.name} sudah bebas dan bersama Arabel`);
        art.classList.remove('is-shaking');
        art.innerHTML = `<img src="${asset(animal.saved)}" alt="Arabel bersama ${animal.name} yang sudah diselamatkan" /><span class="kalimantan-freed-sticker">Bebas! 🌿</span>`;
        card.querySelector('.kalimantan-tap-count').textContent = 'Kembali ke habitat!';
        status.textContent = '+10 koin! 🪙';
        rescued += 1;
        earned += 10;
        gameState.addCoins(10);
        scene.querySelector('#kalimantan-rescued-count').textContent = `${rescued} / ${animals.length}`;
        scene.querySelector('#kalimantan-earned-count').textContent = String(earned);
        tip.textContent = `Hore! ${animal.name} sudah bebas. Terima kasih sudah menolong!`;
        sound.playVictory();

        if (rescued === animals.length) {
          window.setTimeout(showResult, 900);
        }
      });
      grid.appendChild(card);
    });
  }

  scene.querySelector('#kalimantan-start').addEventListener('click', () => {
    sound.playPop();
    intro.classList.add('hidden');
    game.classList.remove('hidden');
    buildCages();
  });

  scene.querySelector('#kalimantan-replay').addEventListener('click', () => {
    sound.playPop();
    result.classList.add('hidden');
    rescued = 0;
    earned = 0;
    finished = false;
    scene.querySelector('#kalimantan-rescued-count').textContent = `0 / ${animals.length}`;
    scene.querySelector('#kalimantan-earned-count').textContent = '0';
    tip.textContent = 'Ayo bantu teman-teman hewan kembali ke rumah mereka! 🌳';
    buildCages();
  });
}
