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
    price: 4
  }
};

const RAMEN_ASSET = `${ASSET}/ramen-builder`;
const ramenOptions = {
  noodles: [
    { id: 'straight-medium', name: 'Mie lurus sedang', position: '0% 0%' },
    { id: 'thick', name: 'Mie tebal', position: '100% 0%' },
    { id: 'curly', name: 'Mie keriting', position: '0% 100%' },
    { id: 'wavy', name: 'Mie bergelombang', position: '100% 100%' }
  ],
  proteins: [
    { id: 'chicken', name: 'Irisan ayam', position: '0% 0%' },
    { id: 'beef', name: 'Irisan daging sapi', position: '100% 0%' },
    { id: 'mushroom', name: 'Irisan jamur', position: '0% 100%' },
    { id: 'crab', name: 'Crab stick', position: '100% 100%' }
  ],
  broths: [
    { id: 'tantanmen', name: 'Tantanmen · Pedas wijen', position: '0% 0%' },
    { id: 'kare', name: 'Kare ramen · Kari Jepang', position: '100% 0%' },
    { id: 'tsukemen', name: 'Tsukemen · Kuah celup', position: '0% 100%' },
    { id: 'chizu', name: 'Chizu ramen · Keju', position: '100% 100%' }
  ]
};

const ramenSheets = {
  empty: `${RAMEN_ASSET}/empty-bowl.png`,
  noodleChoices: `${RAMEN_ASSET}/noodle-choices.png`,
  proteinChoices: `${RAMEN_ASSET}/protein-choices.png`,
  brothChoices: `${RAMEN_ASSET}/broth-choices.png`,
  egg: `${RAMEN_ASSET}/egg.png`,
  nori: `${RAMEN_ASSET}/nori.png`,
  scallion: `${RAMEN_ASSET}/scallion.png`,
  noodles: `${RAMEN_ASSET}/state-noodles.png`,
  eggAdded: `${RAMEN_ASSET}/state-egg.png`,
  noriAdded: `${RAMEN_ASSET}/state-nori.png`
};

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

export function renderTokyoScene(container) {
  const sceneEl = document.createElement('div');
  sceneEl.className = 'scene scene-destination scene-tokyo';
  let restaurant = null;
  let selectedExtras = new Set();
  let ramenOrder = null;
  let activeRamenDrag = null;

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
      </div>
    `;
    sceneEl.querySelectorAll('[data-shop]').forEach(button => button.addEventListener('click', () => {
      sound.playPop();
      restaurant = button.dataset.shop;
      selectedExtras = new Set();
      ramenOrder = restaurant === 'ramen' ? {
        step: 'noodles',
        noodles: null,
        egg: false,
        nori: false,
        protein: null,
        scallion: false,
        broth: null,
        paid: false
      } : null;
      renderBuilder();
    }));
  }

  function renderBuilder() {
    if (restaurant === 'ramen') {
      renderRamenBuilder();
      return;
    }

    renderSushiBuilder();
  }

  function renderRamenBuilder() {
    const order = ramenOrder;
    if (!order) return;

    const noodle = ramenOptions.noodles.find(item => item.id === order.noodles);
    const protein = ramenOptions.proteins.find(item => item.id === order.protein);
    const broth = ramenOptions.broths.find(item => item.id === order.broth);
    const dish = getRamenDish(order, noodle, protein, broth);
    const choices = getRamenChoices(order);
    const canContinue = (order.step === 'noodles' && order.noodles)
      || (order.step === 'toppings' && order.egg && order.nori)
      || (order.step === 'protein' && order.protein)
      || (order.step === 'scallion' && order.scallion);
    const stepIndex = ['noodles', 'toppings', 'protein', 'scallion', 'broth'].indexOf(order.step);
    const bowlMarkup = dish.isEmpty
      ? `<img src="${ramenSheets.empty}" alt="Mangkuk ramen kosong" draggable="false" />`
      : `<div class="tokyo-ramen-atlas tokyo-ramen-bowl-atlas" role="img" aria-label="Mangkuk ramen yang sedang diracik" style="--atlas-image:url('${dish.image}');--atlas-position:${noodle.position}"></div>`;
    const choicesMarkup = choices.map(item => {
      const selected = item.selected;
      const locked = item.locked;
      const art = item.image
        ? `<img src="${item.image}" alt="" draggable="false" />`
        : `<span class="tokyo-ramen-atlas" style="--atlas-image:url('${item.atlas}');--atlas-position:${item.position}"></span>`;
      return `<button class="tokyo-ramen-choice ${selected ? 'is-selected' : ''} ${locked ? 'is-locked' : ''}"
        type="button" data-ramen-group="${item.group}" data-ramen-item="${item.id}"
        aria-label="${item.name}" aria-pressed="${selected}" ${locked ? 'disabled aria-disabled="true"' : ''}>
        ${art}${selected ? '<span class="tokyo-ramen-choice-check" aria-hidden="true">✓</span>' : ''}
      </button>`;
    }).join('');

    sceneEl.innerHTML = `
      ${background}
      <main class="tokyo-ramen-game" data-step="${order.step}">
        <section class="tokyo-ramen-display-panel">
          <button class="tokyo-ramen-back" id="tokyo-ramen-back" type="button" aria-label="Kembali ke pilihan restoran">←</button>
          <div class="tokyo-ramen-progress" aria-label="Tahap meracik ramen">
            ${['noodles', 'toppings', 'protein', 'scallion', 'broth'].map((step, index) => `<span class="${index === stepIndex ? 'is-current' : ''} ${index < stepIndex ? 'is-done' : ''}" aria-hidden="true"></span>`).join('')}
          </div>
          <div class="tokyo-ramen-dropzone ${dish.isEmpty ? 'is-empty' : ''}" id="tokyo-ramen-dropzone" role="img" aria-label="Mangkuk ramen, jatuhkan pilihan bahan di sini">
            <div class="tokyo-ramen-dish ${dish.isEmpty ? 'is-empty' : 'is-filled'} ${activeRamenDrag ? 'is-dragging' : ''}">
              ${bowlMarkup}
            </div>
          </div>
          <div class="tokyo-ramen-display-actions">
            ${canContinue ? '<button class="btn btn-primary btn-large tokyo-ramen-next" id="tokyo-ramen-next" type="button">Lanjutkan →</button>' : ''}
            ${order.step === 'broth' && order.broth ? `<button class="btn btn-primary btn-large tokyo-ramen-pay" id="tokyo-ramen-pay" type="button">Bayar · 🪙 ${menu.ramen.price}</button>` : ''}
          </div>
        </section>
        <aside class="tokyo-ramen-picker ${choices.length === 1 ? 'has-one-choice' : ''}" aria-label="Pilihan bahan ramen">
          <div class="tokyo-ramen-choice-grid count-${choices.length}">${choicesMarkup}</div>
        </aside>
      </main>
      ${order.broth ? `<div class="tokyo-ramen-receipt hidden" id="tokyo-ramen-receipt" role="dialog" aria-modal="true" aria-labelledby="tokyo-ramen-receipt-title">
        ${buildRamenReceipt(order, noodle, protein, broth)}
      </div>` : ''}
      <div class="tokyo-notice hidden" id="tokyo-ramen-notice" role="status"></div>
    `;

    sceneEl.querySelector('#tokyo-ramen-back').addEventListener('click', () => {
      sound.playPop();
      cancelRamenDrag();
      renderRestaurantChoice();
    });
    sceneEl.querySelector('#tokyo-ramen-next')?.addEventListener('click', () => {
      sound.playPop();
      if (order.step === 'noodles') order.step = 'toppings';
      else if (order.step === 'toppings') order.step = 'protein';
      else if (order.step === 'protein') order.step = 'scallion';
      else if (order.step === 'scallion') order.step = 'broth';
      renderRamenBuilder();
    });
    sceneEl.querySelector('#tokyo-ramen-pay')?.addEventListener('click', payForRamen);
    sceneEl.querySelector('#tokyo-ramen-close')?.addEventListener('click', () => { sound.playPop(); renderRestaurantChoice(); });
    sceneEl.querySelector('#tokyo-ramen-again')?.addEventListener('click', () => {
      sound.playPop();
      ramenOrder = { step: 'noodles', noodles: null, egg: false, nori: false, protein: null, scallion: false, broth: null, paid: false };
      renderRamenBuilder();
    });
    sceneEl.querySelectorAll('.tokyo-ramen-choice:not(:disabled)').forEach(button => {
      button.addEventListener('pointerdown', event => startRamenDrag(event, button));
      button.addEventListener('click', event => {
        if (event.detail !== 0) return;
        placeRamenItem(button.dataset.ramenGroup, button.dataset.ramenItem);
      });
    });
    const dropzone = sceneEl.querySelector('#tokyo-ramen-dropzone');
    dropzone.addEventListener('pointerenter', () => dropzone.classList.add('is-hovering'));
    dropzone.addEventListener('pointerleave', () => dropzone.classList.remove('is-hovering'));
  }

  function getRamenDish(order, noodle, protein, broth) {
    if (!noodle) return { image: ramenSheets.empty, isEmpty: true };
    if (broth) return { image: `${RAMEN_ASSET}/state-broth-${protein.id}-${broth.id}.png` };
    if (order.scallion) return { image: `${RAMEN_ASSET}/state-scallion-${protein.id}.png` };
    if (protein) return { image: `${RAMEN_ASSET}/state-protein-${protein.id}.png` };
    if (order.nori) return { image: ramenSheets.noriAdded };
    if (order.egg) return { image: ramenSheets.eggAdded };
    return { image: ramenSheets.noodles };
  }

  function getRamenChoices(order) {
    if (order.step === 'noodles') return ramenOptions.noodles.map(item => ({ ...item, group: 'noodles', atlas: ramenSheets.noodleChoices, selected: order.noodles === item.id }));
    if (order.step === 'toppings') return [
      { id: 'egg', name: 'Telur setengah matang', group: 'toppings', image: ramenSheets.egg, selected: order.egg, locked: order.egg },
      { id: 'nori', name: 'Nori', group: 'toppings', image: ramenSheets.nori, selected: order.nori, locked: !order.egg || order.nori }
    ];
    if (order.step === 'protein') return ramenOptions.proteins.map(item => ({ ...item, group: 'protein', atlas: ramenSheets.proteinChoices, selected: order.protein === item.id }));
    if (order.step === 'scallion') return [{ id: 'scallion', name: 'Daun bawang', group: 'scallion', image: ramenSheets.scallion, selected: order.scallion, locked: order.scallion }];
    return ramenOptions.broths.map(item => ({ ...item, group: 'broth', atlas: ramenSheets.brothChoices, selected: order.broth === item.id }));
  }

  function placeRamenItem(group, id) {
    const order = ramenOrder;
    if (!order) return;
    if (group === 'noodles' && order.step === 'noodles') order.noodles = id;
    else if (group === 'toppings' && order.step === 'toppings' && id === 'egg' && !order.egg) order.egg = true;
    else if (group === 'toppings' && order.step === 'toppings' && id === 'nori' && order.egg && !order.nori) order.nori = true;
    else if (group === 'protein' && order.step === 'protein' && !order.protein) order.protein = id;
    else if (group === 'scallion' && order.step === 'scallion' && !order.scallion) order.scallion = true;
    else if (group === 'broth' && order.step === 'broth' && !order.broth) order.broth = id;
    else return;
    sound.playPop();
    renderRamenBuilder();
  }

  function startRamenDrag(event, button) {
    if (event.button !== 0 || activeRamenDrag) return;
    event.preventDefault();
    const group = button.dataset.ramenGroup;
    const id = button.dataset.ramenItem;
    const art = button.querySelector('.tokyo-ramen-atlas, img');
    const ghost = document.createElement('div');
    ghost.className = `tokyo-ramen-drag-ghost ${art.classList.contains('tokyo-ramen-atlas') ? 'is-atlas' : ''}`;
    if (art.classList.contains('tokyo-ramen-atlas')) {
      ghost.style.setProperty('--atlas-image', getComputedStyle(art).getPropertyValue('--atlas-image'));
      ghost.style.setProperty('--atlas-position', getComputedStyle(art).getPropertyValue('--atlas-position'));
    } else {
      ghost.style.backgroundImage = `url("${art.src}")`;
    }
    document.body.appendChild(ghost);
    activeRamenDrag = { group, id, ghost, pointerId: event.pointerId };
    moveRamenGhost(event);
    document.addEventListener('pointermove', moveRamenGhost, { passive: false });
    document.addEventListener('pointerup', finishRamenDrag, { once: true });
    document.addEventListener('pointercancel', cancelRamenDrag, { once: true });
  }

  function moveRamenGhost(event) {
    if (!activeRamenDrag || (event.pointerId && event.pointerId !== activeRamenDrag.pointerId)) return;
    event.preventDefault();
    activeRamenDrag.ghost.style.left = `${event.clientX}px`;
    activeRamenDrag.ghost.style.top = `${event.clientY}px`;
    const overDropzone = document.elementFromPoint(event.clientX, event.clientY)?.closest('#tokyo-ramen-dropzone');
    sceneEl.querySelector('#tokyo-ramen-dropzone')?.classList.toggle('is-hovering', !!overDropzone);
  }

  function finishRamenDrag(event) {
    if (!activeRamenDrag) return;
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('#tokyo-ramen-dropzone');
    const { group, id } = activeRamenDrag;
    cleanupRamenDrag();
    if (target) placeRamenItem(group, id);
  }

  function cleanupRamenDrag() {
    if (!activeRamenDrag) return;
    activeRamenDrag.ghost.remove();
    activeRamenDrag = null;
    document.removeEventListener('pointermove', moveRamenGhost);
    document.removeEventListener('pointerup', finishRamenDrag);
    document.removeEventListener('pointercancel', cancelRamenDrag);
    sceneEl.querySelector('#tokyo-ramen-dropzone')?.classList.remove('is-hovering');
  }

  function cancelRamenDrag() {
    cleanupRamenDrag();
  }

  function buildRamenReceipt(order, noodle, protein, broth) {
    const picks = [
      ['Mie', noodle?.name],
      ['Telur', order.egg ? 'Telur setengah matang' : null],
      ['Nori', order.nori ? 'Nori' : null],
      ['Isian', protein?.name],
      ['Daun bawang', order.scallion ? 'Daun bawang' : null],
      ['Kuah', broth?.name]
    ].filter(([, value]) => value);
    return `<div class="tokyo-ramen-receipt-card bounce-in">
      <div class="tokyo-ramen-receipt-art"><div class="tokyo-ramen-atlas" role="img" aria-label="Ramen yang dipesan" style="--atlas-image:url('${getRamenDish(order, noodle, protein, broth).image}');--atlas-position:${noodle.position}"></div></div>
      <div class="tokyo-ramen-receipt-copy">
        <span class="tokyo-ramen-receipt-mark">🍜</span>
        <h2 id="tokyo-ramen-receipt-title">Nota · 1 porsi ramen</h2>
        <div class="tokyo-ramen-receipt-lines">${picks.map(([label, value]) => `<div><span>${label}</span><strong>${value}</strong></div>`).join('')}</div>
        <div class="tokyo-ramen-receipt-total"><span>Total</span><strong>${menu.ramen.price} koin</strong></div>
        <div class="tokyo-ramen-receipt-actions">
          <button class="btn btn-secondary" id="tokyo-ramen-again" type="button">Racik lagi</button>
          <button class="btn btn-primary" id="tokyo-ramen-close" type="button">Selesai</button>
        </div>
      </div>
    </div>`;
  }

  function payForRamen() {
    if (!ramenOrder || ramenOrder.paid || !ramenOrder.broth) return;
    if (gameState.getCoins() < menu.ramen.price) {
      const notice = sceneEl.querySelector('#tokyo-ramen-notice');
      notice.textContent = `Koin Arabel belum cukup. Perlu ${menu.ramen.price} koin untuk membayar ramen.`;
      notice.classList.remove('hidden');
      sound.playPop();
      return;
    }
    gameState.spendCoins(menu.ramen.price);
    ramenOrder.paid = true;
    sound.playVictory();
    sceneEl.querySelector('#tokyo-ramen-receipt').classList.remove('hidden');
  }

  function renderSushiBuilder() {
    const shop = menu.sushi;
    const ready = selectedExtras.size === 2;
    const pickedItems = [shop.base, ...shop.extras.filter(item => selectedExtras.has(item.id))];
    const finishedImage = ready ? `${ASSET}/finished/sushi/sushi-${sushiResultImage(selectedExtras)}.png` : null;

    sceneEl.innerHTML = `
      ${background}
      <div class="tokyo-page-shell tokyo-builder-shell">
        <header class="tokyo-builder-header">
          <div>
            <span class="location-badge">📍 Tokyo · ${shop.name}</span>
            <h2>Racik sushi Arabel</h2>
            <p>Nasi putih wajib, lalu pilih tepat 2 bahan tambahan.</p>
          </div>
          <button class="btn btn-secondary tokyo-back-shops" id="tokyo-back-shops">← Pilih toko</button>
        </header>
        <div class="tokyo-builder-layout tokyo-builder-layout-art">
          <section class="tokyo-meal-preview tokyo-meal-preview-art" aria-live="polite">
            <div class="tokyo-preview-topline"><span>Simulasi hidangan Arabel</span><span class="tokyo-price-tag">🪙 ${shop.price} koin</span></div>
            <div class="tokyo-plate-wrap is-sushi ${ready ? 'is-ready' : ''}">
              ${ready ? `<div class="tokyo-finished-meal finished-sushi"><img src="${finishedImage}" alt="Ilustrasi sushi dengan bahan pilihan Arabel" /></div>` : `
                <div class="tokyo-food-bowl">
                  <div class="tokyo-sushi-rice"><img src="${shop.base.image}" alt="Nasi putih wajib" /></div>
                </div>
              `}
            </div>
            <div class="tokyo-preview-copy" id="tokyo-preview-copy">
              ${ready ? `<strong>Siap disajikan!</strong><span>${pickedItems.map(item => item.name).join(' + ')}</span>` : `<strong>${selectedExtras.size}/2 bahan tambahan</strong><span>Nasi putih selalu menjadi dasar sushi.</span>`}
            </div>
            ${ready ? `<button class="btn btn-primary btn-large tokyo-order-button" id="tokyo-order">Pesan & bayar ${shop.price} koin ✨</button>` : '<div class="tokyo-order-placeholder">Lengkapi pilihan untuk melihat tombol pesan</div>'}
            <div class="tokyo-balance">Koin Arabel: <strong>${gameState.getCoins()}</strong> 🪙</div>
          </section>
          <section class="tokyo-ingredient-panel tokyo-ingredient-panel-art">
            <div class="tokyo-choice-group"><div class="tokyo-section-title"><span>1</span><div><h3>Dasar sushi</h3><p>Nasi putih selalu dipakai</p></div></div><div class="tokyo-rice-required"><img src="${shop.base.image}" alt="Nasi putih" /><span>Nasi putih <b>Wajib</b></span><span class="rice-check">✓</span></div></div>
            <div class="tokyo-choice-group">
              <div class="tokyo-section-title"><span>2</span><div><h3>Pilih 2 bahan tambahan</h3><p>${selectedExtras.size}/2 sudah dipilih · ketuk lagi untuk batal</p></div></div>
              <div class="tokyo-ingredients-grid tokyo-ingredients-grid-art">
                ${shop.extras.map(item => `
                  <button class="tokyo-ingredient tokyo-food-option ${selectedExtras.has(item.id) ? 'is-selected' : ''}" data-ingredient="${item.id}" aria-pressed="${selectedExtras.has(item.id)}" ${!selectedExtras.has(item.id) && selectedExtras.size >= 2 ? 'disabled' : ''}>
                    <span class="tokyo-option-art"><img src="${item.image}" alt="" /></span><span class="ingredient-name">${item.name}</span><i>${selectedExtras.has(item.id) ? '✓ Dipilih' : '＋ Pilih'}</i>
                  </button>`).join('')}
              </div>
            </div>
          </section>
        </div>
      </div>
      <div class="tokyo-served-overlay hidden" id="tokyo-served-overlay" role="dialog" aria-modal="true" aria-labelledby="tokyo-served-title">
        <div class="tokyo-served-card bounce-in"><div class="served-sparkles">🌸 ✨ 🍽️</div><h2 id="tokyo-served-title">Pesanan Arabel siap!</h2><p id="tokyo-served-copy"></p><div class="tokyo-served-arabel"><img src="public/assets/characters/arabel/arabel.png" alt="Arabel menikmati makanan"/><span>Itadakimasu! Nyam! 💛</span></div><div class="tokyo-served-actions"><button class="btn btn-secondary btn-large" id="tokyo-again">Racik lagi</button><button class="btn btn-primary btn-large" id="tokyo-another-shop">Pilih toko lain</button></div></div>
      </div>
      <div class="tokyo-notice hidden" id="tokyo-notice" role="status"></div>
    `;

    sceneEl.querySelector('#tokyo-back-shops').addEventListener('click', () => { sound.playPop(); renderRestaurantChoice(); });
    sceneEl.querySelectorAll('[data-ingredient]').forEach(button => button.addEventListener('click', () => {
      const id = button.dataset.ingredient;
      if (selectedExtras.has(id)) selectedExtras.delete(id);
      else if (selectedExtras.size < 2) selectedExtras.add(id);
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
      sceneEl.querySelector('#tokyo-served-copy').textContent = `${ingredientsText}. ${shop.price} koin sudah dibayarkan. Selamat makan, Arabel!`;
      sceneEl.querySelector('#tokyo-served-overlay').classList.remove('hidden');
    });
    sceneEl.querySelector('#tokyo-again')?.addEventListener('click', () => { sound.playPop(); selectedExtras = new Set(); renderBuilder(); });
    sceneEl.querySelector('#tokyo-another-shop')?.addEventListener('click', () => { sound.playPop(); renderRestaurantChoice(); });
  }

  renderRestaurantChoice();
}
