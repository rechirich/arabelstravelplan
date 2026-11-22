/**
 * Scene: Bali, Indonesia - Liburan Santai & Toko Permen Manis
 * Specification:
 * - Background: Bali (public/assets/backgrounds/bali.jpg)
 * - 1/3 Left viewport: Mama, Papa, and Arabel (Arabel positioned between Mama & Papa)
 * - 2/3 Right viewport: Pop-up with subtle slow zoom in zoom out motion on each candy.
 * - 8 selectable candies from user attachment (1 coin each).
 * - Bottom button with text "Bayar".
 * - Notification popup showing:
 *   - Coin sebelumnya
 *   - Bayar permen berapa
 *   - Coin tersisa berapa
 * - Next scene automatically returns to Rumah (Cisauk) with travel loading screen.
 */

import { gameState } from '../state.js';
import { sound } from '../audio.js';
import { animateCoinFly } from '../components/celebration.js';

export function renderBaliScene(container, { onBackHome, onOpenMap }) {
  const sceneEl = document.createElement('div');
  sceneEl.className = 'scene scene-destination scene-bali';

  // 8 Candies data
  const candies = [
    { id: 1, name: 'Lolipop Pelangi Spiral', icon: 'public/assets/items/candies/candy-1.png', type: 'lollipop' },
    { id: 2, name: 'Permen Stik Garis Manis', icon: 'public/assets/items/candies/candy-2.png', type: 'stick' },
    { id: 3, name: 'Permen Bungkus Merah Kuning', icon: 'public/assets/items/candies/candy-3.png', type: 'wrapped' },
    { id: 4, name: 'Permen Biru Ceria', icon: 'public/assets/items/candies/candy-4.png', type: 'wrapped' },
    { id: 5, name: 'Permen Hijau Manis Segar', icon: 'public/assets/items/candies/candy-5.png', type: 'wrapped' },
    { id: 6, name: 'Jelly Bean Stroberi', icon: 'public/assets/items/candies/candy-6.png', type: 'jelly' },
    { id: 7, name: 'Donat Cokelat Tabur Meises', icon: 'public/assets/items/candies/candy-7.png', type: 'donut' },
    { id: 8, name: 'Permen Pita Belang Emas', icon: 'public/assets/items/candies/candy-8.png', type: 'wrapped' }
  ];

  let selectedCandies = new Set();

  sceneEl.innerHTML = `
    <!-- Background Image Bali -->
    <div class="scene-bg" style="background-image: url('public/assets/backgrounds/bali.jpg');">
      <div class="dest-overlay-gradient"></div>
    </div>

    <!-- Location Banner Top -->
    <div class="dest-location-banner bali-top-banner">
      <span class="location-badge">📍 Pura Ulun Danu & Toko Permen, Bali</span>
      <h2>Liburan Manis Bersama Mama & Papa</h2>
    </div>

    <!-- Main Bali 2-Column Split: 1/3 Left Characters, 2/3 Right Candy Shop Modal -->
    <div class="bali-main-layout">
      <!-- 1/3 Left: Mama, Arabel, Papa (Arabel in between) -->
      <div class="bali-col-family">
        <div class="bali-family-trio">
          <!-- Mama (Left) -->
          <div class="bali-char-card char-mama" id="bali-mama-card">
            <img src="public/assets/characters/cisauk/mama.png" alt="Mama" class="family-sprite" />
            <div class="char-name-tag">Mama</div>
            <div class="char-bubble hidden" id="bubble-mama-bali">
              Pilih permen yang kamu suka ya, Arabel! 🍬
            </div>
          </div>

          <!-- Arabel (Center, in between Mama and Papa) -->
          <div class="bali-char-card char-arabel" id="bali-arabel-card">
            <img src="public/assets/characters/arabel/arabel.png" alt="Arabel" class="family-sprite gentle-float" />
            <div class="char-name-tag">Arabel (4 Tahun)</div>
            <div class="char-bubble show" id="bubble-arabel-bali">
              Hore! Toko permennya lucu sekali! 💖
            </div>
          </div>

          <!-- Papa (Right) -->
          <div class="bali-char-card char-papa" id="bali-papa-card">
            <img src="public/assets/characters/cisauk/papa.png" alt="Papa" class="family-sprite" />
            <div class="char-name-tag">Papa</div>
            <div class="char-bubble hidden" id="bubble-papa-bali">
              Satu permen hanya 1 koin lho! 🪙
            </div>
          </div>
        </div>
      </div>

      <!-- 2/3 Right: Candy Pop-Up Store Modal -->
      <div class="bali-col-candy-store">
        <div class="candy-popup-card bounce-in">
          <div class="candy-popup-header">
            <div class="candy-header-title">
              <span class="candy-title-icon">🍭</span>
              <h3>Pilih Permen Kesukaan Arabel</h3>
            </div>
            <div class="candy-price-badge">
              <img src="public/assets/items/coin.svg" class="coin-icon coin-spin" alt="Koin" />
              <span>1 Permen = 1 Koin</span>
            </div>
          </div>

          <p class="candy-prompt-text">Ketuk permen yang ingin dibeli! Permen bergoyang lembut menunggumu ✨</p>

          <!-- 8 Candies Grid with gentle zoom in zoom out motion -->
          <div class="candies-grid" id="candies-grid">
            ${candies.map(candy => `
              <button 
                class="candy-item-btn candy-zoom" 
                data-id="${candy.id}" 
                title="${candy.name}"
              >
                <div class="candy-img-wrap">
                  <img src="${candy.icon}" alt="${candy.name}" class="candy-img" />
                </div>
                <div class="candy-select-badge">
                  <span class="badge-unchecked">1 🪙</span>
                  <span class="badge-checked">✓ Dipilih</span>
                </div>
              </button>
            `).join('')}
          </div>

          <!-- Bottom Action Bar with Total & Bayar Button -->
          <div class="candy-footer-bar">
            <div class="candy-selection-summary">
              <span>Dipilih: <strong id="selected-candy-count">0</strong> permen</span>
              <span class="summary-cost">Total: <strong id="selected-candy-cost">0</strong> Koin</span>
            </div>

            <button class="btn btn-primary btn-large btn-bayar" id="btn-bayar-permen">
              <span class="btn-bayar-icon">💳</span>
              <span class="btn-bayar-text">Bayar</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Notification Popup After Payment -->
    <div class="game-result-modal hidden" id="bali-receipt-modal">
      <div class="result-card bounce-in receipt-card">
        <div class="result-star-burst">🍭 ✨ 🍬</div>
        <h2 class="result-title">Permen Berhasil Dibeli! 🎉</h2>
        <p class="result-subtitle">Nyam nyam! Permen manis siap dinikmati bersama keluarga di rumah.</p>

        <!-- Detailed Coin Breakdown as requested -->
        <div class="receipt-breakdown">
          <div class="receipt-row">
            <span class="receipt-label">Koin Sebelumnya:</span>
            <span class="receipt-val" id="receipt-coin-before">0 🪙</span>
          </div>
          <div class="receipt-row receipt-deduct">
            <span class="receipt-label">Bayar Permen (<span id="receipt-candy-count">0</span> buah):</span>
            <span class="receipt-val" id="receipt-coin-spent">-0 🪙</span>
          </div>
          <div class="receipt-divider"></div>
          <div class="receipt-row receipt-final">
            <span class="receipt-label">Koin Tersisa:</span>
            <span class="receipt-val highlight-green" id="receipt-coin-remaining">0 🪙</span>
          </div>
        </div>

        <div class="result-actions">
          <button class="btn btn-primary btn-large" id="btn-bali-return-home">
            <span>🏡 Kembali ke Rumah Cisauk</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Insufficient Coin Friendly Toast Modal -->
    <div class="game-result-modal hidden" id="bali-need-coins-modal">
      <div class="result-card bounce-in">
        <div class="result-star-burst">🪙 💖</div>
        <h2 class="result-title">Koin Kurang Sedikit!</h2>
        <p class="result-subtitle">Arabel butuh lebih banyak koin untuk membayar semua permen ini.</p>
        <p class="result-hint">Yuk kembali ke Cisauk untuk main kucing atau siram bunga dan dapatkan koin! 🌸</p>
        <div class="result-actions">
          <button class="btn btn-secondary btn-large" id="btn-dismiss-need-coins">
            <span>Kurangi Pilihan Permen</span>
          </button>
          <button class="btn btn-primary btn-large" id="btn-earn-coins-home">
            <span>🏡 Kumpulkan Koin di Cisauk</span>
          </button>
        </div>
      </div>
    </div>
  `;

  container.innerHTML = '';
  container.appendChild(sceneEl);

  // References
  const candiesGrid = sceneEl.querySelector('#candies-grid');
  const countEl = sceneEl.querySelector('#selected-candy-count');
  const costEl = sceneEl.querySelector('#selected-candy-cost');
  const btnBayar = sceneEl.querySelector('#btn-bayar-permen');
  const receiptModal = sceneEl.querySelector('#bali-receipt-modal');
  const needCoinsModal = sceneEl.querySelector('#bali-need-coins-modal');

  // Interactive Family Dialogue triggers
  const triggerBubble = (bubbleId) => {
    sound.playPop();
    const bubble = sceneEl.querySelector(`#${bubbleId}`);
    if (bubble) {
      bubble.classList.remove('hidden');
      bubble.classList.add('show');
      setTimeout(() => bubble.classList.remove('show'), 3000);
    }
  };
  sceneEl.querySelector('#bali-mama-card').addEventListener('click', () => triggerBubble('bubble-mama-bali'));
  sceneEl.querySelector('#bali-papa-card').addEventListener('click', () => triggerBubble('bubble-papa-bali'));
  sceneEl.querySelector('#bali-arabel-card').addEventListener('click', () => triggerBubble('bubble-arabel-bali'));

  // Candy Selection Toggles
  candiesGrid.querySelectorAll('.candy-item-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      sound.playPop();
      const id = parseInt(btn.dataset.id, 10);
      if (selectedCandies.has(id)) {
        selectedCandies.delete(id);
        btn.classList.remove('selected');
      } else {
        selectedCandies.add(id);
        btn.classList.add('selected');
      }
      updateSummary();
    });
  });

  function updateSummary() {
    const count = selectedCandies.size;
    const cost = count * 1; // 1 coin each
    countEl.textContent = count;
    costEl.textContent = cost;
    // Button Bayar stays steady without distracting pulse motion
  }

  // Handle "Bayar" click
  btnBayar.addEventListener('click', (e) => {
    sound.playPop();
    const count = selectedCandies.size;
    if (count === 0) {
      // Gentle reminder bubble
      const arabelBubble = sceneEl.querySelector('#bubble-arabel-bali');
      arabelBubble.textContent = 'Pilih permen yang Arabel suka dulu yuk! 🍭';
      arabelBubble.classList.add('show');
      setTimeout(() => arabelBubble.classList.remove('show'), 2500);
      return;
    }

    const cost = count * 1;
    const coinsBefore = gameState.getCoins();

    if (coinsBefore < cost) {
      // Need coins
      needCoinsModal.classList.remove('hidden');
      return;
    }

    // Success transaction
    sound.playVictory();
    gameState.spendCoins(cost);
    const coinsRemaining = gameState.getCoins();

    // Trigger visual coin animation
    const rect = btnBayar.getBoundingClientRect();
    animateCoinFly(rect.left + rect.width / 2, rect.top);

    // Populate receipt modal as strictly specified
    sceneEl.querySelector('#receipt-coin-before').textContent = `${coinsBefore} Koin 🪙`;
    sceneEl.querySelector('#receipt-candy-count').textContent = count;
    sceneEl.querySelector('#receipt-coin-spent').textContent = `-${cost} Koin 🪙`;
    sceneEl.querySelector('#receipt-coin-remaining').textContent = `${coinsRemaining} Koin 🪙`;

    receiptModal.classList.remove('hidden');
  });

  // Insufficient coins modal buttons
  sceneEl.querySelector('#btn-dismiss-need-coins').addEventListener('click', () => {
    sound.playPop();
    needCoinsModal.classList.add('hidden');
  });

  sceneEl.querySelector('#btn-earn-coins-home').addEventListener('click', () => {
    sound.playPop();
    needCoinsModal.classList.add('hidden');
    if (onBackHome) onBackHome();
  });

  // "Scene selanjutnya adalah kembali ke Rumah"
  sceneEl.querySelector('#btn-bali-return-home').addEventListener('click', () => {
    sound.playPop();
    receiptModal.classList.add('hidden');
    if (onBackHome) onBackHome();
  });
}
