/** Tokyo dining scene: build one sushi or ramen order from the supplied food art. */

import { gameState } from '../state.js';
import { sound } from '../audio.js';

const ASSET = 'public/assets/tokyo';
const menu = {
  sushi: {
    name: 'Sushi Tradisional',
    art: `${ASSET}/shops/sushi-shop.png`,
    price: 3,
    base: { id: 'rice', name: 'Nasi putih', image: `${ASSET}/ingredients/sushi/rice.png` },
    extras: [
      { id: 'salmon', name: 'Salmon', image: `${ASSET}/ingredients/sushi/salmon.png` },
      { id: 'tuna', name: 'Tuna', image: `${ASSET}/ingredients/sushi/tuna.png` },
      { id: 'shrimp', name: 'Udang', image: `${ASSET}/ingredients/sushi/shrimp.png` },
      { id: 'tamago', name: 'Telur tamago', image: `${ASSET}/ingredients/sushi/tamago.png` },
      { id: 'avocado', name: 'Alpukat', image: `${ASSET}/ingredients/sushi/avocado.png` },
      { id: 'cucumber', name: 'Mentimun', image: `${ASSET}/ingredients/sushi/cucumber.png` },
      { id: 'roe', name: 'Telur ikan', image: `${ASSET}/ingredients/sushi/roe.png` },
      { id: 'nori', name: 'Rumput laut', image: `${ASSET}/ingredients/sushi/nori.png` }
    ]
  },
  ramen: {
    name: 'Ramen Tradisional',
    art: `${ASSET}/shops/ramen-shop.png`,
    price: 4,
    noodles: [
      { id: 'curly', name: 'Mie keriting', image: `${ASSET}/ingredients/ramen/noodles-curly.png` },
      { id: 'straight', name: 'Mie lurus', image: `${ASSET}/ingredients/ramen/noodles-straight.png` }
    ],
    extras: [
      { id: 'garlic', name: 'Bawang putih cincang', image: `${ASSET}/ingredients/ramen/garlic.png` },
      { id: 'nori', name: 'Rumput laut', image: `${ASSET}/ingredients/ramen/nori.png` },
      { id: 'chicken', name: 'Daging ayam', image: `${ASSET}/ingredients/ramen/chicken.png` },
      { id: 'beef', name: 'Daging sapi', image: `${ASSET}/ingredients/ramen/beef.png` },
      { id: 'egg', name: 'Telur setengah matang', image: `${ASSET}/ingredients/ramen/egg.png` }
    ]
  }
};

const ramenFinishedRecipes = [
  { image: 1, noodles: 'curly', extras: ['chicken', 'egg', 'garlic'] },
  { image: 2, noodles: 'straight', extras: ['beef', 'egg', 'nori'] },
  { image: 3, noodles: 'curly', extras: ['chicken', 'beef', 'egg'] },
  { image: 4, noodles: 'straight', extras: ['chicken', 'nori', 'garlic'] },
  { image: 5, noodles: 'straight', extras: ['beef', 'nori', 'egg'] },
  { image: 6, noodles: 'curly', extras: ['chicken', 'egg', 'garlic'] },
  { image: 7, noodles: 'curly', extras: ['beef', 'nori', 'garlic'] },
  { image: 8, noodles: 'straight', extras: ['chicken', 'egg', 'garlic'] },
  { image: 9, noodles: 'curly', extras: ['beef', 'egg', 'nori'] },
  { image: 10, noodles: 'curly', extras: ['chicken', 'beef', 'nori'] }
];

function sushiResultImage(selected) {
  if (selected.has('salmon') && (selected.has('cucumber') || selected.has('avocado'))) return 10;
  if (selected.has('shrimp') && (selected.has('cucumber') || selected.has('avocado'))) return 12;
  if (selected.has('roe')) return 7;
  if (selected.has('salmon')) return 1;
  if (selected.has('tuna')) return selected.has('nori') ? 8 : 2;
  if (selected.has('shrimp')) return 4;
  if (selected.has('tamago')) return 5;
  if (selected.has('avocado') || selected.has('cucumber')) return 10;
  if (selected.has('nori')) return 9;
  return 1;
}

function ramenResultImage(noodles, selected) {
  const ranked = ramenFinishedRecipes.map(recipe => ({
    ...recipe,
    score: recipe.extras.reduce((score, id) => score + (selected.has(id) ? 2 : -1), 0)
      + (recipe.noodles === noodles ? 3 : -2)
  })).sort((a, b) => b.score - a.score);
  return `${ASSET}/finished/ramen/ramen-${ranked[0].image}.png`;
}

export function renderTokyoScene(container, { onBackHome, onOpenMap }) {
  const sceneEl = document.createElement('div');
  sceneEl.className = 'scene scene-destination scene-tokyo';
  let restaurant = null;
  let selectedExtras = new Set();
  let selectedNoodles = null;
  let selectedBroth = 'kaldu';

  container.innerHTML = '';
  container.appendChild(sceneEl);

  const background = '<div class="tokyo-photo-backdrop" aria-hidden="true"></div><div class="tokyo-white-wash" aria-hidden="true"></div>';

  function renderRestaurantChoice() {
    sceneEl.innerHTML = `
      ${background}
      <div class="tokyo-page-shell">
        <header class="tokyo-top-card">
          <span class="location-badge">📍 Tokyo, Jepang</span>
          <h2>Selamat datang di restoran Jepang! 🍣</h2>
          <p>Pilih satu toko untuk mulai meracik hidangan Arabel.</p>
        </header>
        <section class="tokyo-shop-grid tokyo-shop-grid-art" aria-label="Pilih restoran">
          ${Object.entries(menu).map(([id, shop]) => `
            <button class="tokyo-shop-card tokyo-shop-card-art" data-shop="${id}" aria-label="Masuk ${shop.name}">
              <span class="tokyo-shop-art"><img src="${shop.art}" alt="Ilustrasi ${shop.name}" /></span>
              <span class="tokyo-shop-title">${shop.name}</span>
              <span class="tokyo-shop-copy">Pilih bahan favorit Arabel</span>
              <span class="tokyo-shop-go">Masuk toko <span aria-hidden="true">➜</span></span>
            </button>
          `).join('')}
        </section>
        <div class="tokyo-bottom-nav">
          <button class="btn btn-secondary btn-large" id="tokyo-choice-map">🗺️ Peta</button>
          <button class="btn btn-primary btn-large" id="tokyo-choice-home">🏡 Kembali ke Cisauk</button>
        </div>
      </div>
    `;
    sceneEl.querySelectorAll('[data-shop]').forEach(button => button.addEventListener('click', () => {
      sound.playPop();
      restaurant = button.dataset.shop;
      selectedExtras = new Set();
      selectedNoodles = null;
      selectedBroth = 'kaldu';
      renderBuilder();
    }));
    sceneEl.querySelector('#tokyo-choice-map').addEventListener('click', () => onOpenMap?.());
    sceneEl.querySelector('#tokyo-choice-home').addEventListener('click', () => onBackHome?.());
  }

  function renderBuilder() {
    const shop = menu[restaurant];
    const isSushi = restaurant === 'sushi';
    const ready = isSushi ? selectedExtras.size === 2 : !!selectedNoodles && selectedExtras.size === 3;
    const pickedItems = isSushi
      ? [shop.base, ...shop.extras.filter(item => selectedExtras.has(item.id))]
      : [shop.noodles.find(item => item.id === selectedNoodles), ...shop.extras.filter(item => selectedExtras.has(item.id))].filter(Boolean);
    const finishedImage = ready
      ? (isSushi ? `${ASSET}/finished/sushi/sushi-${sushiResultImage(selectedExtras)}.png` : ramenResultImage(selectedNoodles, selectedExtras))
      : null;

    sceneEl.innerHTML = `
      ${background}
      <div class="tokyo-page-shell tokyo-builder-shell">
        <header class="tokyo-builder-header">
          <div>
            <span class="location-badge">📍 Tokyo · ${shop.name}</span>
            <h2>${isSushi ? 'Racik sushi Arabel' : 'Racik ramen Arabel'}</h2>
            <p>${isSushi ? 'Nasi putih wajib, lalu pilih tepat 2 bahan tambahan.' : 'Pilih satu jenis mie, lalu pilih tepat 3 bahan tambahan.'}</p>
          </div>
          <button class="btn btn-secondary tokyo-back-shops" id="tokyo-back-shops">← Pilih toko</button>
        </header>
        <div class="tokyo-builder-layout tokyo-builder-layout-art">
          <section class="tokyo-meal-preview tokyo-meal-preview-art" aria-live="polite">
            <div class="tokyo-preview-topline"><span>Simulasi hidangan Arabel</span><span class="tokyo-price-tag">🪙 ${shop.price} koin</span></div>
            <div class="tokyo-plate-wrap ${isSushi ? 'is-sushi' : 'is-ramen'} ${selectedBroth === 'pedas' ? 'is-spicy' : ''} ${ready ? 'is-ready' : ''}">
              ${ready ? `<div class="tokyo-finished-meal ${isSushi ? 'finished-sushi' : 'finished-ramen'}"><img src="${finishedImage}" alt="Ilustrasi ${isSushi ? 'sushi' : 'ramen'} dengan bahan pilihan Arabel" /></div>` : `
                <div class="tokyo-food-bowl">
                  <div class="tokyo-noodle-bed ${isSushi ? 'hidden' : ''}">${selectedNoodles ? `<img src="${shop.noodles.find(item => item.id === selectedNoodles).image}" alt="${shop.noodles.find(item => item.id === selectedNoodles).name}" />` : '<span class="tokyo-preview-placeholder">Pilih mie</span>'}</div>
                  <div class="tokyo-sushi-rice ${isSushi ? '' : 'hidden'}"><img src="${menu.sushi.base.image}" alt="Nasi putih wajib" /></div>
                  <div class="tokyo-topping-layer ramen-toppings ${isSushi ? 'hidden' : ''}">
                    ${shop.extras.filter(item => selectedExtras.has(item.id)).map((item, index) => `<img class="tokyo-topping topping-${index + 1}" src="${item.image}" alt="${item.name}" />`).join('')}
                  </div>
                </div>
                <div class="tokyo-broth-caption ${isSushi ? 'hidden' : ''}">${selectedBroth === 'kaldu' ? 'Kuah kaldu gurih' : 'Kuah pedas ringan'}</div>
              `}
            </div>
            <div class="tokyo-preview-copy" id="tokyo-preview-copy">
              ${ready ? `<strong>Siap disajikan!</strong><span>${pickedItems.map(item => item.name).join(' + ')}</span>` : `<strong>${isSushi ? `${selectedExtras.size}/2 bahan tambahan` : `${selectedNoodles ? 'Mie dipilih' : 'Pilih mie'} · ${selectedExtras.size}/3 bahan`}</strong><span>${isSushi ? 'Nasi putih selalu menjadi dasar sushi.' : 'Hidangan akan muncul setelah semua pilihan lengkap.'}</span>`}
            </div>
            ${ready ? `<button class="btn btn-primary btn-large tokyo-order-button" id="tokyo-order">Pesan & bayar ${shop.price} koin ✨</button>` : '<div class="tokyo-order-placeholder">Lengkapi pilihan untuk melihat tombol pesan</div>'}
            <div class="tokyo-balance">Koin Arabel: <strong>${gameState.getCoins()}</strong> 🪙</div>
          </section>
          <section class="tokyo-ingredient-panel tokyo-ingredient-panel-art">
            ${!isSushi ? `
              <div class="tokyo-choice-group">
                <div class="tokyo-section-title"><span>1</span><div><h3>Pilih jenis mie</h3><p>Pilih salah satu</p></div></div>
                <div class="tokyo-noodle-options">${shop.noodles.map(item => `
                  <button class="tokyo-food-option noodle-option ${selectedNoodles === item.id ? 'is-selected' : ''}" data-noodle="${item.id}" aria-pressed="${selectedNoodles === item.id}">
                    <span class="tokyo-option-art"><img src="${item.image}" alt="" /></span><span>${item.name}</span><i>${selectedNoodles === item.id ? '✓ Dipilih' : 'Pilih'}</i>
                  </button>`).join('')}
                </div>
              </div>
              <div class="tokyo-broth-picker"><div class="tokyo-section-title"><span>2</span><div><h3>Pilih kuah</h3><p>Pilih rasa kuah ramen</p></div></div>
                <div class="tokyo-broth-options">
                  <button class="tokyo-broth-option ${selectedBroth === 'kaldu' ? 'is-selected' : ''}" data-broth="kaldu">🍲 Kuah kaldu</button>
                  <button class="tokyo-broth-option ${selectedBroth === 'pedas' ? 'is-selected' : ''}" data-broth="pedas">🌶️ Kuah pedas</button>
                </div>
              </div>
            ` : `<div class="tokyo-choice-group"><div class="tokyo-section-title"><span>1</span><div><h3>Dasar sushi</h3><p>Nasi putih selalu dipakai</p></div></div><div class="tokyo-rice-required"><img src="${shop.base.image}" alt="Nasi putih" /><span>Nasi putih <b>Wajib</b></span><span class="rice-check">✓</span></div></div>`}
            <div class="tokyo-choice-group">
              <div class="tokyo-section-title"><span>${isSushi ? '2' : '3'}</span><div><h3>${isSushi ? 'Pilih 2 bahan tambahan' : 'Pilih 3 bahan tambahan'}</h3><p>${selectedExtras.size}/${isSushi ? '2' : '3'} sudah dipilih · ketuk lagi untuk batal</p></div></div>
              <div class="tokyo-ingredients-grid tokyo-ingredients-grid-art">
                ${shop.extras.map(item => `
                  <button class="tokyo-ingredient tokyo-food-option ${selectedExtras.has(item.id) ? 'is-selected' : ''}" data-ingredient="${item.id}" aria-pressed="${selectedExtras.has(item.id)}" ${!selectedExtras.has(item.id) && selectedExtras.size >= (isSushi ? 2 : 3) ? 'disabled' : ''}>
                    <span class="tokyo-option-art"><img src="${item.image}" alt="" /></span><span class="ingredient-name">${item.name}</span><i>${selectedExtras.has(item.id) ? '✓ Dipilih' : '＋ Pilih'}</i>
                  </button>`).join('')}
              </div>
            </div>
          </section>
        </div>
        <div class="tokyo-bottom-nav"><button class="btn btn-secondary" id="tokyo-builder-map">🗺️ Peta</button><button class="btn btn-secondary" id="tokyo-builder-home">🏡 Pulang</button></div>
      </div>
      <div class="tokyo-served-overlay hidden" id="tokyo-served-overlay" role="dialog" aria-modal="true" aria-labelledby="tokyo-served-title">
        <div class="tokyo-served-card bounce-in"><div class="served-sparkles">🌸 ✨ 🍽️</div><h2 id="tokyo-served-title">Pesanan Arabel siap!</h2><p id="tokyo-served-copy"></p><div class="tokyo-served-arabel"><img src="public/assets/characters/arabel/arabel.png" alt="Arabel menikmati makanan"/><span>Itadakimasu! Nyam! 💛</span></div><div class="tokyo-served-actions"><button class="btn btn-secondary btn-large" id="tokyo-again">Racik lagi</button><button class="btn btn-primary btn-large" id="tokyo-another-shop">Pilih toko lain</button></div></div>
      </div>
      <div class="tokyo-notice hidden" id="tokyo-notice" role="status"></div>
    `;

    sceneEl.querySelector('#tokyo-back-shops').addEventListener('click', () => { sound.playPop(); renderRestaurantChoice(); });
    sceneEl.querySelector('#tokyo-builder-map').addEventListener('click', () => onOpenMap?.());
    sceneEl.querySelector('#tokyo-builder-home').addEventListener('click', () => onBackHome?.());
    sceneEl.querySelectorAll('[data-noodle]').forEach(button => button.addEventListener('click', () => {
      sound.playPop();
      selectedNoodles = button.dataset.noodle;
      renderBuilder();
    }));
    sceneEl.querySelectorAll('[data-broth]').forEach(button => button.addEventListener('click', () => {
      sound.playPop();
      selectedBroth = button.dataset.broth;
      renderBuilder();
    }));
    sceneEl.querySelectorAll('[data-ingredient]').forEach(button => button.addEventListener('click', () => {
      const id = button.dataset.ingredient;
      if (selectedExtras.has(id)) selectedExtras.delete(id);
      else if (selectedExtras.size < (isSushi ? 2 : 3)) selectedExtras.add(id);
      sound.playPop();
      renderBuilder();
    }));
    sceneEl.querySelector('#tokyo-order')?.addEventListener('click', () => {
      if (!ready) return;
      if (gameState.getCoins() < shop.price) {
        const notice = sceneEl.querySelector('#tokyo-notice');
        notice.textContent = `Koin Arabel belum cukup. Perlu ${shop.price} koin untuk hidangan ini.`;
        notice.classList.remove('hidden');
        sound.playPop();
        return;
      }
      gameState.spendCoins(shop.price);
      sceneEl.querySelector('.tokyo-balance').innerHTML = `Koin Arabel: <strong>${gameState.getCoins()}</strong> 🪙`;
      sound.playVictory();
      const ingredientsText = pickedItems.map(item => item.name).join(', ');
      const brothText = isSushi ? '' : `${selectedBroth === 'kaldu' ? 'Kuah kaldu gurih' : 'Kuah pedas'} · `;
      sceneEl.querySelector('#tokyo-served-copy').textContent = `${brothText}${ingredientsText}. ${shop.price} koin sudah dibayarkan. Selamat makan, Arabel!`;
      sceneEl.querySelector('#tokyo-served-overlay').classList.remove('hidden');
    });
    sceneEl.querySelector('#tokyo-again')?.addEventListener('click', () => { sound.playPop(); selectedExtras = new Set(); selectedNoodles = null; renderBuilder(); });
    sceneEl.querySelector('#tokyo-another-shop')?.addEventListener('click', () => { sound.playPop(); renderRestaurantChoice(); });
  }

  renderRestaurantChoice();
}
