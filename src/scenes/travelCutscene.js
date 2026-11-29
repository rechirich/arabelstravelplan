/**
 * Scene: Cute Travel Journey Transition Cutscene (Loading Screen)
 * Specification:
 * - Every move between locations shows loading screen
 * - Shows from where to where: "Perjalanan dari [Asal] ke [Tujuan]..."
 * - Vehicle adapts: car for land travel (Serang, Magelang, Jogja, Cisauk), airplane for Bali.
 * - Car flipped forward.
 */

import { sound } from '../audio.js';

export function renderTravelCutscene(container, options, maybeOnArrival) {
  // Support both (container, destination, onArrival) and (container, { fromName, toName, vehicle, onArrival })
  let fromName = 'Rumah Cisauk';
  let toName = '';
  let vehicle = 'car';
  let onArrival = null;

  if (typeof maybeOnArrival === 'function') {
    onArrival = maybeOnArrival;
    const dest = options;
    toName = dest.name || dest.shortName || 'Tujuan';
    vehicle = dest.vehicle || 'car';
    if (['bali', 'bunaken', 'tokyo'].includes(dest.id)) vehicle = 'airplane';
  } else if (options && typeof options === 'object') {
    fromName = options.fromName || 'Rumah Cisauk';
    toName = options.toName || (options.destination ? options.destination.name : 'Tujuan');
    vehicle = options.vehicle || (options.destination ? options.destination.vehicle : 'car');
    if (['bali', 'bunaken', 'tokyo'].some(place => `${fromName} ${toName}`.toLowerCase().includes(place))) {
      vehicle = 'airplane';
    }
    onArrival = options.onArrival || maybeOnArrival;
  }

  const cutsceneEl = document.createElement('div');
  cutsceneEl.className = 'scene scene-cutscene';

  const isFlight = vehicle === 'airplane';
  const vehicleSrc = isFlight ? 'public/assets/ui/pesawat.png' : 'public/assets/ui/mobil.png';

  cutsceneEl.innerHTML = `
    <div class="cutscene-sky">
      <div class="cutscene-sun">☀️</div>
      <div class="cutscene-cloud cloud-speed-1">☁️</div>
      <div class="cutscene-cloud cloud-speed-2">☁️</div>
      <div class="cutscene-cloud cloud-speed-3">☁️</div>
    </div>

    ${!isFlight ? `
      <!-- Road and Trees for Car Travel -->
      <div class="cutscene-landscape">
        <div class="cutscene-hills"></div>
        <div class="cutscene-trees">🌳 🌴 🌳 🌴</div>
        <div class="cutscene-road">
          <div class="road-lines"></div>
        </div>
      </div>
    ` : `
      <!-- Sea & Island Silhouette for Flight -->
      <div class="cutscene-sea">
        <div class="sea-waves">🌊 🌊 🌊</div>
      </div>
    `}

    <!-- Animated Vehicle -->
    <div class="cutscene-vehicle-wrap ${isFlight ? 'flying-anim' : 'driving-anim'}">
      <img src="${vehicleSrc}" class="cutscene-vehicle ${!isFlight ? 'cutscene-car' : 'cutscene-plane'}" alt="Kendaraan" />
      <div class="vehicle-passenger">
        <img src="public/assets/characters/arabel/arabel.png" class="passenger-arabel" alt="Arabel" />
      </div>
    </div>

    <!-- Friendly Text Banner -->
    <div class="cutscene-banner bounce-in">
      <div class="cutscene-route-badge">
        <span>${fromName}</span>
        <span class="route-arrow">${isFlight ? '✈️' : '🚗'} ➔</span>
        <span>${toName}</span>
      </div>
      <h2>Perjalanan dari ${fromName} ke ${toName}</h2>
      <p>Ayo berangkat bersama Arabel! 💖</p>
    </div>
  `;

  container.innerHTML = '';
  container.appendChild(cutsceneEl);

  if (isFlight) {
    sound.playPop();
  } else {
    sound.playCarHonk();
  }

  // Journey duration: ~2.2s for pleasant, gentle preschool pacing
  setTimeout(() => {
    cutsceneEl.classList.add('fade-out');
    setTimeout(() => {
      if (onArrival) onArrival();
    }, 350);
  }, 2200);
}
