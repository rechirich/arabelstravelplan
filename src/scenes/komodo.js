import { sound } from '../audio.js';
import { createConfettiBurst } from '../components/celebration.js';

const facts = [
  {
    id: 'habitat',
    title: 'Rumah Komodo',
    text: 'Komodo hidup di beberapa pulau di Indonesia, termasuk Komodo, Rinca, Padar, Gili Motang, Nusa Kode, dan bagian Pulau Flores.',
    image: 'arabel-komodo-map.png',
    alt: 'Arabel menunjukkan peta Pulau Komodo dan pulau-pulau di sekitarnya'
  },
  {
    id: 'size',
    title: 'Kadal terbesar di dunia',
    text: 'Komodo adalah kadal terbesar yang masih hidup di dunia. Tubuhnya panjang dan kuat!',
    image: 'arabel-komodo-size.png',
    alt: 'Arabel berdiri di samping komodo besar'
  },
  {
    id: 'tongue',
    title: 'Lidah bercabang',
    text: 'Lidah komodo yang bercabang membantu menangkap partikel bau di udara, lalu mengikuti jejak aroma dari jauh.',
    image: 'arabel-komodo-tongue.png',
    alt: 'Arabel mengamati lidah komodo yang bercabang'
  },
  {
    id: 'scales',
    title: 'Sisik seperti zirah',
    text: 'Kulit komodo tertutup sisik tebal dan keras yang membantu melindungi tubuhnya, seperti baju zirah.',
    image: 'arabel-komodo-scales.png',
    alt: 'Arabel menunjukkan sisik tebal pada tubuh komodo'
  },
  {
    id: 'climb-swim',
    title: 'Jago berenang dan memanjat',
    text: 'Komodo dapat berenang menyeberangi air dan juga memanjat, terutama saat tubuhnya masih kecil.',
    image: 'arabel-komodo-climb-swim.png',
    alt: 'Arabel menunjukkan komodo yang memanjat dan berenang'
  },
  {
    id: 'baby-tree',
    title: 'Bayi komodo suka naik pohon',
    text: 'Komodo kecil sering memanjat pohon untuk bermain dan berlindung dari komodo yang lebih besar serta pemangsa lain.',
    image: 'arabel-komodo-baby-tree.png',
    alt: 'Arabel menunjuk anak-anak komodo yang memanjat pohon'
  }
];

const asset = file => `public/assets/komodo/${file}`;

function shuffledFacts() {
  const order = [...facts];
  for (let index = order.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [order[index], order[swapIndex]] = [order[swapIndex], order[index]];
  }
  return order;
}

export function renderKomodoScene(container) {
  const scene = document.createElement('div');
  scene.className = 'scene scene-komodo';
  scene.innerHTML = `
    <div class="komodo-backdrop" aria-hidden="true"></div>
    <div class="komodo-shade" aria-hidden="true"></div>

    <section class="komodo-intro" id="komodo-intro" aria-labelledby="komodo-intro-title">
      <div class="komodo-welcome-copy">
        <span class="komodo-eyebrow">Nusa Tenggara Timur · Indonesia</span>
        <h1 id="komodo-intro-title">Selamat datang di Pulau Komodo!</h1>
        <div class="komodo-greeting" lang="kvh">
          <small>Bahasa Komodo</small>
          <strong>Mai Reheng Lee Kiling Modo</strong>
          <span>Selamat datang di Pulau Komodo</span>
        </div>
        <p>Arabel punya enam cerita seru tentang komodo. Yuk, kita kenalan!</p>
        <button class="btn btn-primary btn-large komodo-start" id="komodo-start" type="button">Mulai Mengenal Komodo</button>
      </div>
      <div class="komodo-welcome-art">
        <img src="${asset('arabel-welcome.png')}" alt="Arabel menyambut di Pulau Komodo" />
      </div>
    </section>

    <main class="komodo-story hidden" id="komodo-story" aria-label="Cerita tentang komodo">
      <header class="komodo-story-header">
        <div>
          <span class="komodo-eyebrow">Cerita satwa · Pulau Komodo</span>
          <h1>Yuk, kenali komodo!</h1>
        </div>
        <div class="komodo-progress" aria-live="polite"><span id="komodo-progress">1 / 6</span></div>
      </header>
      <section class="komodo-story-layout">
        <button class="komodo-fact-image" id="komodo-fact-image" type="button" aria-label="Ketuk Arabel untuk melanjutkan cerita">
          <img id="komodo-fact-art" src="${asset('arabel-komodo-map.png')}" alt="" draggable="false" />
        </button>
        <article class="komodo-fact-card" aria-live="polite" aria-atomic="true">
          <span class="komodo-fact-kicker">FAKTA <strong id="komodo-fact-number">1</strong> DARI 6</span>
          <h2 id="komodo-fact-title"></h2>
          <p id="komodo-fact-text"></p>
          <div class="komodo-story-footer">
            <span>Ketuk gambar Arabel untuk lanjut</span>
            <button class="btn btn-primary komodo-next" id="komodo-next" type="button">Lanjut ✨</button>
          </div>
        </article>
      </section>
    </main>

    <section class="komodo-complete hidden" id="komodo-complete" role="dialog" aria-modal="true" aria-labelledby="komodo-complete-title">
      <div class="komodo-complete-card">
        <img src="${asset('arabel-komodo-map.png')}" alt="Arabel selesai bercerita tentang komodo" />
        <div>
          <span class="komodo-eyebrow">Petualangan selesai 🌟</span>
          <h2 id="komodo-complete-title">Hebat! Kamu sudah mengenal komodo!</h2>
          <p>Enam cerita Pulau Komodo sudah kamu dengarkan.</p>
          <button class="btn btn-primary btn-large" id="komodo-again" type="button">Jelajahi lagi 🦎</button>
        </div>
      </div>
    </section>
  `;

  container.replaceChildren(scene);

  const intro = scene.querySelector('#komodo-intro');
  const story = scene.querySelector('#komodo-story');
  const complete = scene.querySelector('#komodo-complete');
  const factImage = scene.querySelector('#komodo-fact-image');
  const factArt = scene.querySelector('#komodo-fact-art');
  const factTitle = scene.querySelector('#komodo-fact-title');
  const factText = scene.querySelector('#komodo-fact-text');
  const factNumber = scene.querySelector('#komodo-fact-number');
  const progress = scene.querySelector('#komodo-progress');
  const next = scene.querySelector('#komodo-next');
  let order = shuffledFacts();
  let currentIndex = 0;

  function showFact() {
    const fact = order[currentIndex];
    factArt.src = asset(fact.image);
    factArt.alt = fact.alt;
    factImage.setAttribute('aria-label', `Ketuk untuk ${currentIndex === order.length - 1 ? 'menyelesaikan cerita' : 'mendengar cerita berikutnya'}: ${fact.title}`);
    factTitle.textContent = fact.title;
    factText.textContent = fact.text;
    factNumber.textContent = String(currentIndex + 1);
    progress.textContent = `${currentIndex + 1} / ${order.length}`;
    next.textContent = currentIndex === order.length - 1 ? 'Selesai 🌟' : 'Lanjut ✨';
  }

  function beginStory() {
    order = shuffledFacts();
    currentIndex = 0;
    showFact();
    intro.classList.add('hidden');
    complete.classList.add('hidden');
    story.classList.remove('hidden');
  }

  function advanceStory() {
    if (currentIndex === order.length - 1) {
      story.classList.add('hidden');
      complete.classList.remove('hidden');
      sound.playVictory();
      createConfettiBurst();
      return;
    }
    currentIndex += 1;
    showFact();
    sound.playPop();
  }

  scene.querySelector('#komodo-start').addEventListener('click', () => {
    beginStory();
    sound.playPop();
  });
  factImage.addEventListener('click', advanceStory);
  next.addEventListener('click', advanceStory);
  scene.querySelector('#komodo-again').addEventListener('click', () => {
    complete.classList.add('hidden');
    intro.classList.remove('hidden');
    order = shuffledFacts();
    sound.playPop();
  });
}
