/**
 * Arabel's Traveling Plan - Parent Gate & Settings Modal
 * Secure reset protection so children do not accidentally lose progress.
 */

import { gameState } from '../state.js';
import { sound } from '../audio.js';

export function openParentsModal() {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';

  // Random simple math question for parent gate
  const a = Math.floor(Math.random() * 5) + 3;
  const b = Math.floor(Math.random() * 4) + 2;
  const expectedAnswer = a + b;

  overlay.innerHTML = `
    <div class="modal-card parents-modal-card bounce-in">
      <div class="modal-header">
        <h2 class="modal-title">⚙️ Ruang Orang Tua & Pengaturan</h2>
        <button class="btn btn-close" id="btn-close-parents">✖</button>
      </div>

      <div class="parents-content">
        <section class="parents-section">
          <h3>Tentang Game: Arabel's Traveling Plan</h3>
          <p>
            Game ini dirancang khusus untuk anak prasekolah (usia 4 tahun).
            Aktivitas mudah dipahami, tidak ada batas waktu, tidak ada kondisi kalah,
            dan semua progres tersimpan secara aman di browser lokal Anda tanpa iklan,
            tanpa login, dan tanpa koneksi ke server eksternal.
          </p>
        </section>

        <section class="parents-section">
          <h3>Suara & Efek</h3>
          <p>Audio disintesis secara lembut menggunakan Web Audio API internal.</p>
          <button class="btn btn-secondary" id="btn-toggle-sound-parent">
            Ubah Suara: <strong id="parent-sound-status">${sound.isEnabled() ? 'Aktif (ON)' : 'Mati (OFF)'}</strong>
          </button>
        </section>

        <section class="parents-section parent-danger-zone">
          <h3>Mulai Ulang Progres (Reset Game)</h3>
          <p>Untuk memulai game dari awal, jawab verifikasi orang tua di bawah ini:</p>
          <div class="math-gate-box">
            <label for="math-input">Berapa hasil dari <strong>${a} + ${b}</strong>?</label>
            <input type="number" id="math-input" class="input-math" placeholder="Jawaban" />
          </div>
          <button class="btn btn-danger" id="btn-reset-progress">
            Mulai Ulang Progres
          </button>
          <div id="reset-msg" class="reset-msg"></div>
        </section>
      </div>

      <div class="modal-footer">
        <button class="btn btn-primary" id="btn-close-parents-bottom">
          Kembali ke Permainan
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

  overlay.querySelector('#btn-close-parents').addEventListener('click', closeFn);
  overlay.querySelector('#btn-close-parents-bottom').addEventListener('click', closeFn);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeFn();
  });

  // Sound toggle button in parent modal
  const soundStatus = overlay.querySelector('#parent-sound-status');
  overlay.querySelector('#btn-toggle-sound-parent').addEventListener('click', () => {
    const isNowOn = sound.toggle();
    soundStatus.textContent = isNowOn ? 'Aktif (ON)' : 'Mati (OFF)';
    const topSound = document.querySelector('#sound-icon');
    if (topSound) topSound.textContent = isNowOn ? '🔊' : '🔇';
  });

  // Reset progress logic with math verification
  const resetBtn = overlay.querySelector('#btn-reset-progress');
  const mathInput = overlay.querySelector('#math-input');
  const resetMsg = overlay.querySelector('#reset-msg');

  resetBtn.addEventListener('click', () => {
    const val = parseInt(mathInput.value, 10);
    if (val === expectedAnswer) {
      sound.playPop();
      gameState.resetProgress();
      resetMsg.style.color = '#10B981';
      resetMsg.textContent = 'Progres berhasil diatur ulang ke kondisi awal!';
      setTimeout(() => {
        closeFn();
        window.location.reload();
      }, 1200);
    } else {
      sound.playPop();
      resetMsg.style.color = '#EF4444';
      resetMsg.textContent = 'Jawaban belum tepat. Progres tidak diubah.';
    }
  });
}
