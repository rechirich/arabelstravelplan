/** Tokyo dining scene: choose a traditional sushi or ramen restaurant and build a meal. */

import { sound } from '../audio.js';

const restaurantData = {
  sushi: {
    name: 'Sushi Tradisional',
    heading: 'Sushi pilihan Arabel',
    icon: 'public/assets/ui/avatars/sushi-shop.svg',
    base: '🍚',
    baseName: 'Nasi sushi',
    items: [
      { id: 'rice', name: 'Nasi sushi', icon: '🍚' },
      { id: 'shrimp', name: 'Udang matang', icon: '🍤' },
      { id: 'salmon', name: 'Salmon matang', icon: '🐟' },
      { id: 'tamago', name: 'Telur tamago', icon: '🍳' },
      { id: 'nori', name: 'Rumput laut nori', icon: '🟩' },
      { id: 'cucumber', name: 'Mentimun', icon: '🥒' }
    ]
  },
  ramen: {
    name: 'Ramen Tradisional',
    heading: 'Ramen hangat pilihan Arabel',
    icon: 'public/assets/ui/avatars/ramen-shop.svg',
    base: '🍜',
    baseName: 'Mie ramen',
    items: [
      { id: 'garlic', name: 'Bawang putih cincang', icon: '🧄' },
      { id: 'nori', name: 'Rumput laut lembaran', icon: '🟩' },
      { id: 'chicken', name: 'Ayam', icon: '🍗' },
      { id: 'egg', name: 'Telur setengah matang, dibelah dua', icon: '🥚🥚' },
      { id: 'beef', name: 'Irisan daging sapi', icon: '🥩' }
    ]
  }
};

export function renderTokyoScene(container, { onBackHome, onOpenMap }) {
  const sceneEl = document.createElement('div');
  sceneEl.className = 'scene scene-destination scene-tokyo';
  let selectedRestaurant = null;
  let selectedIngredients = new Set();
  let selectedBroth = 'kaldu';

  container.innerHTML = '';
  container.appendChild(sceneEl);

  function renderRestaurantChoice() {
    selectedRestaurant = null;
    sceneEl.innerHTML = `
      <div class="tokyo-backdrop" aria-hidden="true"></div>
      <header class="tokyo-top-card">
        <span class="location-badge">📍 Tokyo, Jepang</span>
        <h2>Arabel mau makan apa hari ini? 🍣 🍜</h2>
        <p>Pilih salah satu restoran tradisional untuk mulai meracik makanan.</p>
      </header>
      <div class="tokyo-choice-layout">
        <div class="tokyo-choice-arabel">
          <div class="tokyo-sakura" aria-hidden="true">🌸 ✨ 🌸</div>
          <img src="public/assets/characters/arabel/arabel.png" alt="Arabel di Tokyo" />
          <div class="tokyo-speech">Aku ingin pilih bahan makananku sendiri! 😊</div>
        </div>
        <div class="tokyo-shop-grid">
          ${Object.entries(restaurantData).map(([id, shop]) => `
            <button class="tokyo-shop-card" data-shop="${id}">
              <span class="tokyo-shop-art"><img src="${shop.icon}" alt="" /></span>
              <span class="tokyo-shop-title">${shop.name}</span>
              <span class="tokyo-shop-copy">Pilih bahan yang Arabel suka</span>
              <span class="tokyo-shop-go">Masuk restoran <span aria-hidden="true">➜</span></span>
            </button>
          `).join('')}
        </div>
      </div>
      <div class="tokyo-bottom-nav">
        <button class="btn btn-secondary btn-large" id="tokyo-choice-map">🗺️ Peta</button>
        <button class="btn btn-primary btn-large" id="tokyo-choice-home">🏡 Kembali ke Cisauk</button>
      </div>
    `;

    sceneEl.querySelectorAll('[data-shop]').forEach(button => {
      button.addEventListener('click', () => {
        sound.playPop();
        selectedRestaurant = button.dataset.shop;
        selectedIngredients = new Set(selectedRestaurant === 'sushi' ? ['rice'] : []);
        selectedBroth = 'kaldu';
        renderMealBuilder();
      });
    });
    sceneEl.querySelector('#tokyo-choice-map').addEventListener('click', () => onOpenMap?.());
    sceneEl.querySelector('#tokyo-choice-home').addEventListener('click', () => onBackHome?.());
  }

  function renderMealBuilder() {
    const shop = restaurantData[selectedRestaurant];
    sceneEl.innerHTML = `
      <div class="tokyo-backdrop" aria-hidden="true"></div>
      <header class="tokyo-builder-header">
        <div>
          <span class="location-badge">📍 Tokyo · ${shop.name}</span>
          <h2>${shop.heading}</h2>
          <p>Ketuk bahan untuk menambahkannya ke porsi Arabel.</p>
        </div>
        <button class="btn btn-secondary tokyo-back-shops" id="tokyo-back-shops">← Pilih restoran</button>
      </header>

      <div class="tokyo-builder-layout">
        <section class="tokyo-meal-preview" aria-live="polite">
          <div class="tokyo-preview-note">Porsi Arabel</div>
          <div class="tokyo-bowl-wrap ${selectedRestaurant === 'sushi' ? 'is-sushi' : 'is-ramen'}">
            <div class="tokyo-broth-label" id="tokyo-broth-label">${selectedRestaurant === 'ramen' ? (selectedBroth === 'kaldu' ? 'Kuah kaldu gurih' : 'Kuah pedas ringan') : 'Sushi kesukaan Arabel'}</div>
            <div class="tokyo-bowl" id="tokyo-bowl">
              <span class="tokyo-bowl-base">${shop.base}</span>
              <span class="tokyo-bowl-toppings" id="tokyo-bowl-toppings"></span>
            </div>
            <div class="tokyo-plate-caption" id="tokyo-plate-caption">${shop.baseName} siap diracik</div>
          </div>
          <div class="tokyo-preview-arabel">
            <img src="public/assets/characters/arabel/arabel.png" alt="Arabel menunggu makanannya" />
            <span id="tokyo-preview-message">Kelihatannya lezat! 😋</span>
          </div>
        </section>

        <section class="tokyo-ingredient-panel">
          ${selectedRestaurant === 'ramen' ? `
            <div class="tokyo-broth-picker">
              <h3>Pilih kuah ramen</h3>
              <div class="tokyo-broth-options">
                <button class="tokyo-broth-option ${selectedBroth === 'kaldu' ? 'is-selected' : ''}" data-broth="kaldu">🍲 Kuah kaldu gurih</button>
                <button class="tokyo-broth-option ${selectedBroth === 'pedas' ? 'is-selected' : ''}" data-broth="pedas">🌶️ Kuah pedas ringan</button>
              </div>
            </div>
          ` : ''}
          <h3>Pilih bahan makanan</h3>
          <p class="tokyo-ingredient-hint">Boleh pilih satu atau banyak. Ketuk lagi untuk menghapus pilihan.</p>
          <div class="tokyo-ingredients-grid">
            ${shop.items.map(item => `
              <button class="tokyo-ingredient ${selectedIngredients.has(item.id) ? 'is-selected' : ''}" data-ingredient="${item.id}" aria-pressed="${selectedIngredients.has(item.id)}">
                <span class="ingredient-icon">${item.icon}</span>
                <span class="ingredient-name">${item.name}</span>
                <span class="ingredient-check">${selectedIngredients.has(item.id) ? '✓ Dipilih' : '＋ Pilih'}</span>
              </button>
            `).join('')}
          </div>
          <div class="tokyo-builder-actions">
            <button class="btn btn-primary btn-large" id="tokyo-serve">Sajikan hidangan ✨</button>
          </div>
        </section>
      </div>

      <div class="tokyo-served-overlay hidden" id="tokyo-served-overlay" role="dialog" aria-modal="true" aria-labelledby="tokyo-served-title">
        <div class="tokyo-served-card bounce-in">
          <div class="served-sparkles">🌸 ✨ 🍽️</div>
          <h2 id="tokyo-served-title">Makanannya siap!</h2>
          <p id="tokyo-served-copy"></p>
          <div class="tokyo-served-arabel"><img src="public/assets/characters/arabel/arabel.png" alt="Arabel senang makan" /><span>Nyam! Terima kasih! 💛</span></div>
          <div class="tokyo-served-actions">
            <button class="btn btn-secondary btn-large" id="tokyo-edit-meal">Racik lagi</button>
            <button class="btn btn-primary btn-large" id="tokyo-another-shop">Pilih restoran lain</button>
          </div>
        </div>
      </div>
    `;

    const selectedItemsMarkup = () => {
      const selected = shop.items.filter(item => selectedIngredients.has(item.id));
      const visible = selectedRestaurant === 'ramen' ? selected : selected.filter(item => item.id !== 'rice');
      const icons = visible.map(item => `<span class="topping-token" title="${item.name}">${item.icon}</span>`).join('');
      sceneEl.querySelector('#tokyo-bowl-toppings').innerHTML = icons;
      sceneEl.querySelector('#tokyo-plate-caption').textContent =
        selected.length ? `${selected.length} bahan pilihan Arabel` : `${shop.baseName} siap diracik`;
      sceneEl.querySelector('#tokyo-broth-label').textContent = selectedRestaurant === 'ramen'
        ? (selectedBroth === 'kaldu' ? 'Kuah kaldu gurih' : 'Kuah pedas ringan')
        : 'Sushi kesukaan Arabel';
    };

    sceneEl.querySelectorAll('[data-ingredient]').forEach(button => {
      button.addEventListener('click', () => {
        const id = button.dataset.ingredient;
        const item = shop.items.find(entry => entry.id === id);
        if (!item) return;
        sound.playPop();
        if (selectedIngredients.has(id)) selectedIngredients.delete(id);
        else selectedIngredients.add(id);
        button.classList.toggle('is-selected', selectedIngredients.has(id));
        button.setAttribute('aria-pressed', String(selectedIngredients.has(id)));
        button.querySelector('.ingredient-check').textContent = selectedIngredients.has(id) ? '✓ Dipilih' : '＋ Pilih';
        selectedItemsMarkup();
      });
    });

    sceneEl.querySelectorAll('[data-broth]').forEach(button => {
      button.addEventListener('click', () => {
        sound.playPop();
        selectedBroth = button.dataset.broth;
        sceneEl.querySelectorAll('[data-broth]').forEach(option => option.classList.toggle('is-selected', option === button));
        selectedItemsMarkup();
      });
    });

    sceneEl.querySelector('#tokyo-back-shops').addEventListener('click', () => {
      sound.playPop();
      renderRestaurantChoice();
    });

    sceneEl.querySelector('#tokyo-serve').addEventListener('click', () => {
      sound.playVictory();
      const chosen = shop.items.filter(item => selectedIngredients.has(item.id));
      const ingredients = chosen.length ? chosen.map(item => item.name).join(', ') : shop.baseName;
      const brothText = selectedRestaurant === 'ramen'
        ? `${selectedBroth === 'kaldu' ? 'Kuah kaldu gurih' : 'Kuah pedas ringan'} dengan `
        : '';
      sceneEl.querySelector('#tokyo-served-copy').textContent = `${brothText}${ingredients}. Arabel siap menikmati hidangannya bersama keluarga.`;
      sceneEl.querySelector('#tokyo-served-overlay').classList.remove('hidden');
    });

    sceneEl.querySelector('#tokyo-edit-meal').addEventListener('click', () => {
      sound.playPop();
      sceneEl.querySelector('#tokyo-served-overlay').classList.add('hidden');
    });
    sceneEl.querySelector('#tokyo-another-shop').addEventListener('click', () => {
      sound.playPop();
      renderRestaurantChoice();
    });
    selectedItemsMarkup();
  }

  renderRestaurantChoice();
}
