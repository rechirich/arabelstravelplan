/**
 * Scene: Interactive Travel Map of Indonesia and Japan
 * Specification:
 * - 2/3 Left Viewport: Interactive globe with Indonesian, Japanese, and African destinations.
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
import { mountWorldGlobe } from './worldGlobe.js';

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
      coords: { x: 30, y: 68 }, // Percentage on the illustrated regional map
      geo: { lon: 106.15, lat: -6.12 },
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
      coords: { x: 35, y: 65 },
      geo: { lon: 106.67, lat: -6.32 },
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
      coords: { x: 42, y: 67 },
      geo: { lon: 110.22, lat: -7.48 },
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
      coords: { x: 47, y: 69 },
      geo: { lon: 110.36, lat: -7.80 },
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
      coords: { x: 55, y: 72 },
      geo: { lon: 115.09, lat: -8.34 },
      vehicle: 'airplane',
      characters: [
        { name: 'Mama', avatar: 'public/assets/characters/avatars/mama.png', role: 'Mama' },
        { name: 'Arabel', avatar: 'public/assets/characters/avatars/arabel.png', role: 'Arabel' },
        { name: 'Papa', avatar: 'public/assets/characters/avatars/papa.png', role: 'Papa' }
      ]
    },
    {
      id: 'bunaken',
      name: 'Bunaken, Sulawesi Utara',
      shortName: 'Bunaken',
      title: 'Snorkeling di Taman Laut Bunaken',
      landmark: 'public/assets/locations/bunaken.png',
      logo: 'public/assets/locations/bunaken.png',
      landmarkName: 'Terumbu Karang Bunaken',
      description: 'Snorkeling selama 60 detik dan beri makan penyu serta ikan yang berenang di sekeliling Arabel. Setiap hewan memberi 1 koin.',
      cost: 0,
      coords: { x: 68, y: 42 },
      geo: { lon: 124.76, lat: 1.62 },
      vehicle: 'airplane',
      characters: [
        { name: 'Penyu', avatar: 'public/assets/bunaken/creatures/creature-02.png', role: 'Teman laut', fit: 'contain' },
        { name: 'Ikan badut', avatar: 'public/assets/bunaken/creatures/creature-03.png', role: 'Teman laut', fit: 'contain' },
        { name: 'Bintang laut', avatar: 'public/assets/bunaken/creatures/creature-07.png', role: 'Teman laut', fit: 'contain' }
      ]
    },
    {
      id: 'tokyo',
      name: 'Tokyo, Jepang',
      shortName: 'Tokyo',
      title: 'Restoran Sushi & Ramen',
      landmark: 'public/assets/locations/tokyo.png',
      logo: 'public/assets/locations/tokyo.png',
      landmarkName: 'Kota Tokyo',
      description: 'Pilih restoran sushi tradisional atau ramen tradisional, lalu susun bahan makanan yang ingin Arabel nikmati.',
      cost: 0,
      coords: { x: 87, y: 20 },
      geo: { lon: 139.69, lat: 35.68 },
      vehicle: 'airplane',
      characters: [
        { name: 'Sushi', avatar: 'public/assets/tokyo/shops/sushi-shop.png', role: 'Restoran tradisional', fit: 'contain' },
        { name: 'Ramen', avatar: 'public/assets/tokyo/shops/ramen-shop.png', role: 'Restoran tradisional', fit: 'contain' }
      ]
    },
    {
      id: 'sahara',
      name: 'Gurun Sahara, Afrika',
      shortName: 'Sahara',
      title: 'Safari Hitung Hewan Afrika',
      landmark: 'public/assets/locations/sahara.png',
      logo: 'public/assets/locations/sahara.png',
      landmarkName: 'Padang Savana Afrika',
      description: 'Amati hewan-hewan Afrika di savana, hitung jumlahnya, dan jawab 10 soal untuk mengumpulkan koin.',
      cost: 0,
      coords: { x: 63, y: 40 },
      geo: { lon: 12, lat: 23 },
      vehicle: 'airplane',
      characters: [
        { name: 'Singa', avatar: 'public/assets/sahara/animals/animal-01.png', role: 'Raja savana' },
        { name: 'Gajah', avatar: 'public/assets/sahara/animals/animal-02.png', role: 'Teman Afrika' },
        { name: 'Jerapah', avatar: 'public/assets/sahara/animals/animal-03.png', role: 'Teman Afrika' }
      ]
    },
    ...[
      ['australia', 'Savannah Australia', 'Australia', 'Hutan dan satwa Australia', 'public/assets/locations/australia-savannah.png', 'Jelajahi savana Australia dan kenali hewan khas seperti kanguru dan koala.', 131.0, -25.3],
      ['saudi-arabia', 'Makkah & Madinah, Arab Saudi', 'Arab Saudi', 'Makkah & Madinah', 'public/assets/locations/saudi-arabia.png', 'Kunjungi dua kota bersejarah Makkah dan Madinah bersama Arabel.', 39.8, 21.4],
      ['new-york', 'New York, Amerika Serikat', 'New York', 'Kota New York', 'public/assets/locations/new-york.png', 'Lihat Patung Liberty dan suasana kota New York bersama Arabel.', -74.0, 40.7],
      ['brazil', 'Rio de Janeiro, Brazil', 'Brazil', 'Rio de Janeiro', 'public/assets/locations/brazil.png', 'Lihat patung Cristo Redentor dan pemandangan indah Rio de Janeiro.', -43.2, -22.9],
      ['portugal', 'Lisbon, Portugal', 'Portugal', 'Kota Lisbon', 'public/assets/locations/portugal.png', 'Naik trem dan menjelajahi jalan-jalan warna-warni di Lisbon.', -9.1, 38.7],
      ['argentina', 'Buenos Aires, Argentina', 'Argentina', 'Kota Buenos Aires', 'public/assets/locations/argentina.png', 'Jelajahi Buenos Aires dan temukan obelisk serta suasana kotanya.', -58.4, -34.6],
      ['england', 'London, Inggris', 'Inggris', 'Kota London', 'public/assets/locations/england.png', 'Lihat Big Ben dan bus merah ikonik yang berkeliling kota London.', -0.1, 51.5],
      ['italy', 'Rome, Italia', 'Italia', 'Kota Roma', 'public/assets/locations/italy.png', 'Temukan Colosseum dan sudut-sudut bersejarah di Roma.', 12.5, 41.9],
      ['vancouver', 'Vancouver, Canada', 'Vancouver', 'Vancouver, Canada', 'public/assets/locations/vancouver.png', 'Nikmati alam, jembatan, dan satwa laut di Vancouver.', -123.1, 49.3],
      ['egypt', 'Cairo, Mesir', 'Mesir', 'Piramida Mesir', 'public/assets/locations/egypt.png', 'Lihat piramida dan Sphinx di Mesir bersama Arabel.', 31.2, 30.0],
      ['minnesota', 'Minnesota, Amerika Serikat', 'Minnesota', 'Danau Minnesota', 'public/assets/locations/minnesota.png', 'Temukan hutan, danau, dan burung loon di Minnesota.', -93.3, 45.0],
      ['seattle', 'Seattle, Amerika Serikat', 'Seattle', 'Kota Seattle', 'public/assets/locations/seattle.png', 'Lihat Space Needle dan pegunungan di sekitar Seattle.', -122.3, 47.6],
      ['china', 'Beijing, China', 'China', 'Tembok Besar China', 'public/assets/locations/china.png', 'Jelajahi Tembok Besar dan kenali satwa China seperti panda.', 116.4, 39.9],
      ['russia', 'Moscow, Rusia', 'Rusia', 'Moskow, Rusia', 'public/assets/locations/russia.png', 'Lihat bangunan warna-warni dan landmark terkenal di Moskow.', 37.6, 55.8],
      ['antarctica', 'Antarktika', 'Antarktika', 'Benua Antarktika', 'public/assets/locations/antarctica.png', 'Jelajahi hamparan es Antarktika dan sapa penguin serta anjing laut.', 0.0, -82.0],
      ['sumatra', 'Pulau Sumatera, Indonesia', 'Sumatera', 'Pulau Sumatera', 'public/assets/locations/sumatra.png', 'Kenali rumah gadang dan satwa khas Sumatera bersama Arabel.', 98.7, 3.6],
      ['kalimantan', 'Pulau Kalimantan, Indonesia', 'Kalimantan', 'Hutan Kalimantan', 'public/assets/locations/kalimantan.png', 'Jelajahi hutan hujan Kalimantan dan cari orangutan di pepohonan.', 113.9, -0.8],
      ['papua', 'Pulau Papua, Indonesia', 'Papua', 'Pulau Papua', 'public/assets/locations/papua.png', 'Kenali rumah pohon, burung cenderawasih, dan budaya Papua.', 138.0, -4.3],
      ['komodo', 'Pulau Komodo, Indonesia', 'Komodo', 'Taman Nasional Komodo', 'public/assets/locations/komodo.png', 'Kunjungi Pulau Komodo dan lihat komodo di alamnya.', 119.5, -8.6],
      ['germany', 'Berlin, Jerman', 'Jerman', 'Kota-kota di Jerman', 'public/assets/locations/germany.png', 'Jelajahi kastil, gerbang, dan desa-desa cantik di Jerman.', 13.4, 52.5],
      ['india', 'India · Agra', 'India', 'Taj Mahal, Agra', 'public/assets/locations/india.png', 'Jelajahi taman Taj Mahal dan cari harimau serta gajah pada ilustrasi India.', 78.0, 27.2],
      ['greenland', 'Greenland', 'Greenland', 'Pesisir Greenland', 'public/assets/locations/greenland.png', 'Lihat rumah-rumah warna-warni, gunung es, dan paus di Greenland.', -42.6, 72.0],
      ['ghana', 'Ghana · Accra', 'Ghana', 'Accra, Ghana', 'public/assets/locations/ghana.png', 'Kenali musik, kain warna-warni, dan alam Ghana bersama Arabel.', -0.2, 5.6],
      ['south-africa', 'Afrika Selatan · Cape Town', 'Afrika Selatan', 'Cape Town, Afrika Selatan', 'public/assets/locations/south-africa.png', 'Lihat pantai, pegunungan, dan satwa khas Afrika Selatan.', 18.4, -33.9],
      ['madagascar', 'Madagaskar', 'Madagaskar', 'Hutan Baobab Madagaskar', 'public/assets/locations/madagascar.png', 'Temukan lemur dan pohon baobab tinggi di Madagaskar.', 47.5, -18.9],
      ['kazakhstan', 'Kazakhstan · Astana', 'Kazakhstan', 'Astana, Kazakhstan', 'public/assets/locations/kazakhstan.png', 'Jelajahi pegunungan dan bangunan unik di Kazakhstan.', 71.4, 51.1],
      ['peru', 'Peru · Machu Picchu', 'Peru', 'Machu Picchu, Peru', 'public/assets/locations/peru.png', 'Jelajahi teras batu Machu Picchu dan pegunungan Andes.', -72.5, -13.2],
      ['mexico', 'Meksiko', 'Meksiko', 'Piramida Maya, Meksiko', 'public/assets/locations/mexico.png', 'Temukan piramida kuno, musik, dan warna-warna ceria di Meksiko.', -99.1, 19.4],
      ['hawaii', 'Hawaii', 'Hawaii', 'Pulau Hawaii', 'public/assets/locations/hawaii.png', 'Nikmati pantai, bunga tropis, dan gunung berapi di Hawaii.', -157.8, 21.3]
    ].map(([id, name, shortName, landmarkName, logo, description, lon, lat]) => {
      const isKalimantan = id === 'kalimantan';
      const isSumatra = id === 'sumatra';
      const isPapua = id === 'papua';
      const isKomodo = id === 'komodo';
      const isPlayable = isKalimantan || isSumatra || isPapua || isKomodo;
      return {
        id,
        name,
        shortName,
        title: name,
        landmark: logo,
        logo,
        landmarkName,
        description: isKalimantan
          ? 'Bebaskan pesut Mahakam, bekantan, orangutan, burung enggang, macan dahan, dan beruang madu. Ketuk setiap kurungan lima kali; setiap hewan memberi 10 koin.'
          : isSumatra
            ? 'Cocokkan enam gambar khas Sumatera. Seret setiap objek berwarna ke gambar bayangannya. Hadiah 100 koin jika semua berhasil dicocokkan.'
            : isPapua
              ? 'Menarilah bersama Arabel sambil mendengarkan lagu Apuse, Sajojo, dan Yamko Rambe Yamko. Hadiah 100 koin setelah ketiga lagu selesai.'
              : isKomodo
                ? 'Dengarkan enam cerita Arabel tentang komodo. Urutan faktanya berbeda setiap kali kamu berkunjung.'
              : description,
        cost: 0,
        coords: { x: 50, y: 50 },
        geo: { lon, lat },
        vehicle: 'airplane',
        characters: isKalimantan ? [
          { name: 'Bekantan', avatar: 'public/assets/kalimantan/saved-bekantan.png', role: 'Teman hutan', fit: 'contain' },
          { name: 'Orangutan', avatar: 'public/assets/kalimantan/saved-orangutan.png', role: 'Teman hutan', fit: 'contain' },
          { name: 'Pesut Mahakam', avatar: 'public/assets/kalimantan/saved-pesut.png', role: 'Teman sungai', fit: 'contain' }
        ] : isSumatra ? [
          { name: 'Arabel', avatar: 'public/assets/sumatra/arabel.png', role: 'Teman perjalanan', fit: 'contain' }
        ] : isPapua ? [
          { name: 'Arabel', avatar: 'public/assets/papua/apuse-1.png', role: 'Teman menari', fit: 'contain' }
        ] : isKomodo ? [
          { name: 'Arabel', avatar: 'public/assets/komodo/arabel-welcome.png', role: 'Pemandu cerita', fit: 'contain' }
        ] : [],
        underDevelopment: !isPlayable
      };
    })
  ];

  let currentSelectedId = 'serang';

  mapEl.innerHTML = `
    <!-- Top Bar Location Title -->
    <div class="map-top-bar">
      <div class="map-badge-title">
        <span class="map-icon">🗺️</span>
        <h2>Peta Perjalanan Arabel</h2>
      </div>
      <div class="map-hint-pill">
        <span>Pilih tempat yang ingin dikunjungi! ✨</span>
      </div>
    </div>

    <!-- Main 2-Column Split: 2/3 Left Map, 1/3 Right Info Panel -->
    <div class="map-split-layout">
      <!-- 2/3 Left: Full Map (Non-scroll, fully visible) -->
      <div class="map-left-col" id="map-scroll-viewport">
        <div class="map-canvas-container" id="map-canvas" aria-label="Globe interaktif">
          <div class="world-globe-loading" aria-live="polite"><span>🌏</span><b>Menyiapkan globe Arabel…</b></div>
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
  const globe = mountWorldGlobe(
    mapEl.querySelector('#map-canvas'),
    destinationsData.map(dest => ({ ...dest, unlocked: dest.id === 'cisauk' || gameState.isUnlocked(dest.id) })),
    {
      onSelect: id => { sound.playPop(); selectDestination(id); },
      onUnlockStatus: id => id === 'cisauk' || gameState.isUnlocked(id)
    }
  );
  globe.ready.then(() => mapEl.querySelector('.world-globe-loading')?.remove());

  function selectDestination(destId) {
    currentSelectedId = destId;
    globe.setSelected(destId);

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
        <!-- Destination logo and name -->
        <div class="info-header">
          <div class="info-landmark-thumb">
            <img src="${dest.logo || dest.landmark}" alt="Logo ${dest.landmarkName}" />
          </div>
          <div class="info-title-wrap">
            <span class="info-landmark-sub">${dest.landmarkName}</span>
            <h3 class="info-title">${dest.name}</h3>
          </div>
        </div>

        <p class="info-desc">${dest.description}</p>

        ${dest.characters?.length ? `
          <div class="info-section-meet">
            <div class="section-meet-heading">
              <span class="meet-icon">👥</span>
              <span>Akan Bertemu:</span>
            </div>
            <div class="face-avatars-row">
              ${dest.characters.map(char => `
                <div class="face-avatar-item">
                  <div class="face-avatar-frame">
                    <img src="${char.avatar}" class="face-avatar-img ${char.fit === 'contain' ? 'has-transparent-avatar' : ''}" alt="${char.name}" />
                  </div>
                  <span class="face-avatar-name">${char.name}</span>
                  <span class="face-avatar-role">${char.role}</span>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Status & Cost Info -->
        <div class="info-status-box">
          ${dest.underDevelopment ? `
            <div class="status-badge-development">
              <span>🛠️</span>
              <strong>Permainan sedang dalam pengembangan</strong>
            </div>
          ` : isUnlocked ? `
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
          ${dest.underDevelopment ? '' : isUnlocked ? `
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

        globe.refreshDestinations();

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
