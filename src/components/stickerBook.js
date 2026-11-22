/**
 * Arabel's Traveling Plan - Sticker & Souvenir Album
 * Shows stickers earned from activities and souvenirs collected from travels!
 */

import { CONFIG } from '../config.js';
import { gameState } from '../state.js';
import { sound } from '../audio.js';

export function openStickerBook() {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';

  const collectedList = gameState.get().stickers;

  const stickersHtml = CONFIG.stickers.map((st) => {
    const isCollected = collectedList.includes(st.id);
    return `
      <div class="sticker-slot ${isCollected ? 'unlocked' : 'locked'}">
        <div class="sticker-badge">
          ${isCollected
            ? `<img src="${st.icon}" class="sticker-img-badge" alt="${st.name}" />`
            : `<span class="lock-placeholder">🔒</span>`
          }
        </div>
        <div class="sticker-name">${isCollected ? st.name : '???'}</div>
        <div class="sticker-desc">${isCollected ? st.desc : 'Belum ditemukan'}</div>
      </div>
    `;
  }).join('');

  overlay.innerHTML = `
    <div class="modal-card sticker-book-card bounce-in">
      <div class="modal-header">
        <h2 class="modal-title">📖 Buku Stiker & Kenang-kenangan Arabel</h2>
        <button class="btn btn-close" id="btn-close-stickers">✖</button>
      </div>

      <div class="sticker-summary-pill">
        Terkumpul: <strong>${collectedList.length}</strong> dari ${CONFIG.stickers.length} Hadiah Cantik! 🌟
      </div>

      <div class="sticker-grid">
        ${stickersHtml}
      </div>

      <div class="modal-footer">
        <button class="btn btn-primary btn-large" id="btn-close-stickers-bottom">
          Tutup Buku 💖
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  const closeFn = () => {
    sound.playPop();
    overlay.classList.add('fade-out');
    setTimeout(() => overlay.remove(), 250);
  };

  overlay.querySelector('#btn-close-stickers').addEventListener('click', closeFn);
  overlay.querySelector('#btn-close-stickers-bottom').addEventListener('click', closeFn);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeFn();
  });
}
