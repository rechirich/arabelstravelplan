/**
 * Scene: Interactive Travel Map of Java & Bali
 * Specification:
 * - 2/3 Left Viewport: Map of Java & Bali (public/assets/ui/peta-jawa-bali.jpg), horizontally scrollable/draggable.
 * - Each location uses its specific landmark illustration:
 *   - Serang: Mercusuar Cikoneng / Anyer
 *   - Cisauk: Stasiun Kereta Cisauk
 *   - Magelang: Candi Borobudur
 *   - Jogja: Tugu Jogja & Delman
 *   - Bali: Pura Ulun Danu & Penari Bali
 * - 1/3 Right Viewport: Details panel showing who Arabel will meet with FACE/AVATAR closeups.
 */

import { CONFIG } from '../config.js';
import { gameState } from '../state.js';
import { sound } from '../audio.js';
import { createConfettiBurst } from '../components/celebration.js';

export function renderTravelMapScene(container, { onSelectDestination, onBackHome }) {
  const mapEl = document.createElement('div');
  mapEl.className = 'scene scene-map scene-map-v2';

  // Destinations data with landmarks and face avatar definitions
  const destinationsData = [
    {
      id: 'serang',
      name: 'Serang, Banten',
      shortName: 'Serang',
      title: 'Rumah Sepupu di Serang',
      landmark: 'public/assets/ui/landmarks/landmark-serang.png',
      landmarkName: 'Mercusuar Anyer',
      description: 'Bermain tendangan penalti sepak bola bersama Mas Gavin, Mbak Adish, dan Mas Kinand!',
      cost: 10,
      coords: { x: 14, y: 44 }, // Percentage on wide map
      vehicle: 'car',
      characters: [
        { name: 'Mas Gavin', avatar: 'public/assets/characters/avatars/gavin.png', role: 'Sepupu' },
        { name: 'Mbak Adish', avatar: 'public/assets/characters/avatars/adish.png', role: 'Sepupu' },
        { name: 'Mas Kinand', avatar: 'public/assets/characters/avatars/kinand.png', role: 'Sepupu' }
      ]
    },
    {
      id: 'cisauk',
      name: 'Cisauk, Tangerang',
      shortName: 'Cisauk',
      title: 'Rumah Arabel di Cisauk',
      landmark: 'public/assets/ui/landmarks/landmark-cisauk.png',
      landmarkName: 'Stasiun Cisauk',
      description: 'Rumah Arabel bersama Mama, Papa, dan 4 kucing kesayangan!',
      cost: 0,
      coords: { x: 23, y: 46 },
      vehicle: 'car',
      characters: [
        { name: 'Arabel', avatar: 'public/assets/characters/avatars/arabel.png', role: 'Aku!' },
        { name: 'Mama', avatar: 'public/assets/characters/avatars/mama.png', role: 'Ibu' },
        { name: 'Papa', avatar: 'public/assets/characters/avatars/papa.png', role: 'Ayah' }
      ]
    },
    {
      id: 'magelang',
      name: 'Magelang, Jawa Tengah',
      shortName: 'Magelang',
      title: 'Kebun Buah Kungbah & Titut',
      landmark: 'public/assets/ui/landmarks/landmark-magelang.png',
      landmarkName: 'Candi Borobudur',
      description: 'Menghitung buah apel, jeruk, dan mangga lebat di kebun bersama Eyang tercinta!',
      cost: 20,
      coords: { x: 47, y: 52 },
      vehicle: 'car',
      characters: [
        { name: 'Kungbah', avatar: 'public/assets/characters/avatars/kungbah.png', role: 'Eyang Kakung' },
        { name: 'Titut', avatar: 'public/assets/characters/avatars/titit.png', role: 'Eyang Putri' }
      ]
    },
    {
      id: 'jogja',
      name: 'D.I. Yogyakarta',
      shortName: 'Jogja',
      title: 'Rumah Oma & Opa (Bonus Koin)',
      landmark: 'public/assets/ui/landmarks/landmark-jogja.png',
      landmarkName: 'Tugu Jogja',
      description: 'Babak bonus penuh berkah! Sapa Oma dan Opa untuk mengumpulkan hingga 20 koin!',
      cost: 30,
      coords: { x: 55, y: 56 },
      vehicle: 'car',
      characters: [
        { name: 'Oma', avatar: 'public/assets/characters/avatars/oma.png', role: 'Nenek' },
        { name: 'Opa', avatar: 'public/assets/characters/avatars/opa.png', role: 'Kakek' }
      ]
    },
    {
      id: 'bali',
      name: 'Pulau Bali',
      shortName: 'Bali',
      title: 'Liburan & Toko Permen Bali',
      landmark: 'public/assets/ui/landmarks/landmark-bali.png',
      landmarkName: 'Pura Ulun Danu',
      description: 'Berlibur bersama Mama dan Papa ke danau yang indah serta memilih 8 permen manis di toko permen!',
      cost: 40,
      coords: { x: 82, y: 45 },
      vehicle: 'airplane',
      characters: [
        { name: 'Mama', avatar: 'public/assets/characters/avatars/mama.png', role: 'Mama' },
        { name: 'Arabel', avatar: 'public/assets/characters/avatars/arabel.png', role: 'Arabel' },
        { name: 'Papa', avatar: 'public/assets/characters/avatars/papa.png', role: 'Papa' }
      ]
    }
  ];

  let currentSelectedId = 'serang';

  mapEl.innerHTML = `
    <!-- Top Bar Location Title -->
    <div class="map-top-bar">
      <div class="map-badge-title">
        <span class="map-icon">🗺️</span>
        <h2>Peta Perjalanan Arabel (Jawa & Bali)</h2>
      </div>
      <div class="map-hint-pill">
        <span>Pilih landmark kota tujuan liburan! 🌸</span>
      </div>
    </div>

    <!-- Main 2-Column Split: 2/3 Left Map, 1/3 Right Info Panel -->
    <div class="map-split-layout">
      <!-- 2/3 Left: Full Map (Non-scroll, fully visible) -->
      <div class="map-left-col" id="map-scroll-viewport">
        <div class="map-canvas-container" id="map-canvas">
          <img src="public/assets/ui/peta-jawa-bali.jpg" class="map-bg-image" alt="Peta Jawa dan Bali" />

          <!-- 5 Landmark Location Pins -->
          <div class="landmarks-layer">
            ${destinationsData.map(dest => {
              const unlocked = dest.id === 'cisauk' || gameState.isUnlocked(dest.id);
              const isSelected = dest.id === currentSelectedId;
              return `
                <div 
                  class="landmark-pin-node ${unlocked ? 'is-unlocked' : 'is-locked'} ${isSelected ? 'is-selected' : ''}" 
                  style="left: ${dest.coords.x}%; top: ${dest.coords.y}%;"
                  data-id="${dest.id}"
                >
                  <div class="landmark-figure-wrap">
                    <img src="${dest.landmark}" class="landmark-img" alt="${dest.landmarkName}" />
                    <span class="landmark-status-icon">${unlocked ? '⭐' : '🔒'}</span>
                  </div>
                  <div class="landmark-name-pill">
                    <span class="pill-dot">📍</span>
                    <span class="pill-title">${dest.shortName}</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <!-- 1/3 Right: Information Panel (Who Arabel Will Meet - Face Avatars) -->
      <div class="map-right-col" id="map-info-panel">
        <!-- Rendered dynamically by updateDetailPanel -->
      </div>
    </div>
  `;

  container.innerHTML = '';
  container.appendChild(mapEl);

  const infoPanel = mapEl.querySelector('#map-info-panel');

  // Pin Click handlers
  mapEl.querySelectorAll('.landmark-pin-node').forEach(pin => {
    pin.addEventListener('click', () => {
      sound.playPop();
      const id = pin.dataset.id;
      selectDestination(id);
    });
  });

  function selectDestination(destId) {
    currentSelectedId = destId;

    // Update active pin visual
    mapEl.querySelectorAll('.landmark-pin-node').forEach(pin => {
      if (pin.dataset.id === destId) {
        pin.classList.add('is-selected');
      } else {
        pin.classList.remove('is-selected');
      }
    });

    updateDetailPanel(destId);
  }

  function updateDetailPanel(destId) {
    const dest = destinationsData.find(d => d.id === destId);
    if (!dest) return;

    const isCisauk = dest.id === 'cisauk';
    const isUnlocked = isCisauk || gameState.isUnlocked(dest.id);
    const userCoins = gameState.getCoins();
    const canAfford = userCoins >= dest.cost;

    infoPanel.innerHTML = `
      <div class="info-card-box bounce-in">
        <!-- Landmark Header -->
        <div class="info-header">
          <div class="info-landmark-thumb">
            <img src="${dest.landmark}" alt="${dest.landmarkName}" />
          </div>
          <div class="info-title-wrap">
            <span class="info-landmark-sub">${dest.landmarkName}</span>
            <h3 class="info-title">${dest.name}</h3>
          </div>
        </div>

        <p class="info-desc">${dest.description}</p>

        <!-- Akan Bertemu Section (Face Avatars) -->
        <div class="info-section-meet">
          <div class="section-meet-heading">
            <span class="meet-icon">👥</span>
            <span>Akan Bertemu:</span>
          </div>

          <div class="face-avatars-row">
            ${dest.characters.map(char => `
              <div class="face-avatar-item">
                <div class="face-avatar-frame">
                  <img src="${char.avatar}" class="face-avatar-img" alt="${char.name}" />
                </div>
                <span class="face-avatar-name">${char.name}</span>
                <span class="face-avatar-role">${char.role}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Status & Cost Info -->
        <div class="info-status-box">
          ${isUnlocked ? `
            <div class="status-badge-unlocked">
              <span>✨ Destinasi Sudah Terbuka!</span>
            </div>
          ` : `
            <div class="status-badge-locked">
              <span class="lock-icon">🔒</span>
              <div class="cost-breakdown">
                <span>Biaya Membuka: <strong>${dest.cost} Koin</strong></span>
                <span class="user-coins-pill">Koin Arabel: ${userCoins} 🪙</span>
              </div>
            </div>
          `}
        </div>

        <!-- Action Button -->
        <div class="info-action-wrap">
          ${isUnlocked ? `
            <button class="btn btn-primary btn-large btn-berangkat" id="btn-go-destination">
              <span>${isCisauk ? '🏡 Kembali ke Rumah' : `Yuk Berangkat! ${dest.vehicle === 'airplane' ? '✈️' : '🚗'}`}</span>
            </button>
          ` : canAfford ? `
            <button class="btn btn-unlock btn-large" id="btn-unlock-destination">
              <span>🔓 Buka Destinasi (${dest.cost} Koin)</span>
            </button>
          ` : `
            <div class="coins-needed-hint">
              <span>Kurang <strong>${dest.cost - userCoins}</strong> koin lagi!</span>
              <button class="btn btn-secondary btn-small" id="btn-earn-more">
                <span>Kumpulkan Koin di Cisauk 🐱</span>
              </button>
            </div>
          `}
        </div>
      </div>
    `;

    // Wire action buttons
    const btnGo = infoPanel.querySelector('#btn-go-destination');
    if (btnGo) {
      btnGo.addEventListener('click', () => {
        sound.playPop();
        if (onSelectDestination) {
          onSelectDestination(dest);
        }
      });
    }

    const btnUnlock = infoPanel.querySelector('#btn-unlock-destination');
    if (btnUnlock) {
      btnUnlock.addEventListener('click', (e) => {
        sound.playVictory();
        gameState.spendCoins(dest.cost);
        gameState.unlockDestination(dest.id);

        createConfettiBurst(window.innerWidth * 0.8, window.innerHeight * 0.6);

        // Update pin
        const pin = mapEl.querySelector(`.landmark-pin-node[data-id="${dest.id}"]`);
        if (pin) {
          pin.classList.remove('is-locked');
          pin.classList.add('is-unlocked');
          const icon = pin.querySelector('.landmark-status-icon');
          if (icon) icon.textContent = '⭐';
        }

        // Re-render info panel
        updateDetailPanel(dest.id);
      });
    }

    const btnEarn = infoPanel.querySelector('#btn-earn-more');
    if (btnEarn) {
      btnEarn.addEventListener('click', () => {
        sound.playPop();
        if (onBackHome) onBackHome();
      });
    }
  }

  // Initial render of detail panel
  selectDestination(currentSelectedId);
}
